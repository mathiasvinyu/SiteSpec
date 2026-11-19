import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { NodePointer, InspectorField, InspectorNodeState } from "./types.js";

export class NodeMutator {
  private filePath: string;

  constructor(workspaceDir: string) {
    this.filePath = path.join(workspaceDir, "sitespec.yaml");
  }

  public getRawDocument(): { doc: YAML.Document.Parsed; text: string } {
    if (!fs.existsSync(this.filePath)) {
      throw new Error(`Specification file not found at ${this.filePath}`);
    }
    const text = fs.readFileSync(this.filePath, "utf8");
    const doc = YAML.parseDocument(text);
    return { doc, text };
  }

  public getNode(pointer: NodePointer): InspectorNodeState {
    const { doc } = this.getRawDocument();
    const rawNode = doc.getIn(pointer.path);

    if (!rawNode) {
      throw new Error(`Node at path ${pointer.path.join(".")} not found`);
    }

    const nodeObj = typeof (rawNode as any)?.toJSON === "function" ? (rawNode as any).toJSON() : rawNode;

    const fields: InspectorField[] = [];
    const sectionType = nodeObj.type || pointer.type || "Section";
    const sectionId = nodeObj.id || pointer.id || "";

    // Generate fields from content object
    if (nodeObj.content && typeof nodeObj.content === "object") {
      for (const [k, v] of Object.entries(nodeObj.content)) {
        if (typeof v === "string") {
          const isLongText = v.length > 60 || k.toLowerCase().includes("sub") || k.toLowerCase().includes("desc");
          fields.push({
            key: `content.${k}`,
            label: this.humanizeKey(k),
            type: isLongText ? "textarea" : "text",
            value: v
          });
        } else if (typeof v === "boolean") {
          fields.push({
            key: `content.${k}`,
            label: this.humanizeKey(k),
            type: "boolean",
            value: v
          });
        } else if (typeof v === "number") {
          fields.push({
            key: `content.${k}`,
            label: this.humanizeKey(k),
            type: "number",
            value: v
          });
        } else if (k === "cta" && typeof v === "object" && v !== null) {
          if ((v as any).label) {
            fields.push({
              key: `content.cta.label`,
              label: "Button Label",
              type: "text",
              value: (v as any).label
            });
          }
          if ((v as any).href) {
            fields.push({
              key: `content.cta.href`,
              label: "Button Link",
              type: "text",
              value: (v as any).href
            });
          }
        }
      }
    }

    // Determine available variants based on section type
    const availableVariants = this.getVariantsForType(sectionType);
    const currentVariant = nodeObj.variant || "default";

    if (availableVariants.length > 0) {
      fields.push({
        key: "variant",
        label: "Visual Variant",
        type: "select",
        value: currentVariant,
        options: availableVariants.map(v => ({ label: this.humanizeKey(v), value: v })),
        isVariant: true
      });
    }

    // Determine index and sibling count for move up / move down
    const sectionIndex = typeof pointer.path[pointer.path.length - 1] === "number"
      ? (pointer.path[pointer.path.length - 1] as number)
      : -1;

    let canMoveUp = false;
    let canMoveDown = false;

    if (sectionIndex >= 0) {
      const parentPath = pointer.path.slice(0, -1);
      const parentNode = doc.getIn(parentPath);
      const parentArray = typeof (parentNode as any)?.toJSON === "function" ? (parentNode as any).toJSON() : parentNode;
      if (Array.isArray(parentArray)) {
        canMoveUp = sectionIndex > 0;
        canMoveDown = sectionIndex < parentArray.length - 1;
      }
    }

    return {
      pointer,
      title: `${sectionType} (${sectionId || "section"})`,
      fields,
      availableVariants,
      currentVariant,
      canMoveUp,
      canMoveDown
    };
  }

  public updateNode(nodePath: Array<string | number>, value: any): { success: boolean; updatedPath: string } {
    const { doc } = this.getRawDocument();
    
    // Convert boolean / number strings if appropriate
    let parsedValue = value;
    if (value === "true") parsedValue = true;
    else if (value === "false") parsedValue = false;
    else if (typeof value === "string" && !isNaN(Number(value)) && value.trim() !== "") {
      parsedValue = Number(value);
    }

    doc.setIn(nodePath, parsedValue);

    const serialized = doc.toString();
    fs.writeFileSync(this.filePath, serialized, "utf8");

    return {
      success: true,
      updatedPath: nodePath.join(".")
    };
  }

  public reorderNodes(pageSlug: string, fromIndex: number, toIndex: number): { success: boolean; newOrder: string[] } {
    const { doc } = this.getRawDocument();

    const sectionsPath = ["pages", pageSlug, "sections"];
    let sectionsNode = doc.getIn(sectionsPath);

    // Fallback if pages is an array instead of keyed object
    if (!sectionsNode) {
      const pagesNode = doc.getIn(["pages"]);
      const pagesArr = typeof (pagesNode as any)?.toJSON === "function" ? (pagesNode as any).toJSON() : pagesNode;
      if (Array.isArray(pagesArr)) {
        const pIndex = pagesArr.findIndex((p: any) => p.slug === pageSlug || (pageSlug === "home" && (p.slug === "/" || p.slug === "home")));
        if (pIndex >= 0) {
          sectionsNode = doc.getIn(["pages", pIndex, "sections"]);
        }
      }
    }

    if (!sectionsNode) {
      throw new Error(`Sections for page '${pageSlug}' not found in specification`);
    }

    const sections = typeof (sectionsNode as any)?.toJSON === "function" ? (sectionsNode as any).toJSON() : sectionsNode;
    if (!Array.isArray(sections)) {
      throw new Error(`Sections at page '${pageSlug}' is not an array`);
    }

    if (fromIndex < 0 || fromIndex >= sections.length || toIndex < 0 || toIndex >= sections.length) {
      throw new Error(`Index out of bounds for reordering (from: ${fromIndex}, to: ${toIndex}, total: ${sections.length})`);
    }

    // Reorder items in YAML Sequence
    const item = (sectionsNode as any).items.splice(fromIndex, 1)[0];
    (sectionsNode as any).items.splice(toIndex, 0, item);

    const serialized = doc.toString();
    fs.writeFileSync(this.filePath, serialized, "utf8");

    const newSections = typeof (sectionsNode as any)?.toJSON === "function" ? (sectionsNode as any).toJSON() : sectionsNode;
    const newOrder = newSections.map((s: any) => s.id || s.type || "section");

    return {
      success: true,
      newOrder
    };
  }

  private humanizeKey(key: string): string {
    return key
      .replace(/([A-Z])/g, " $1")
      .replace(/[-_]/g, " ")
      .replace(/^\w/, c => c.toUpperCase())
      .trim();
  }

  private getVariantsForType(type: string): string[] {
    const t = type.toLowerCase();
    switch (t) {
      case "hero":
        return ["default", "centered-minimal", "split-image-right", "background-media"];
      case "splitcontent":
        return ["default", "side-by-side", "card-grid", "alternating"];
      case "featuregrid":
        return ["default", "3-column", "2-column-cards", "bordered-icons"];
      case "stats":
        return ["default", "inline-counter", "card-grid", "pill-row"];
      case "faq":
        return ["default", "accordion-clean", "two-column-cards"];
      case "contactform":
        return ["default", "split-info-card", "compact-modal", "card-centered"];
      case "pricingtable":
        return ["default", "card-highlight-tier", "comparison-matrix"];
      case "teamgrid":
        return ["default", "avatar-cards", "split-bio-list"];
      default:
        return ["default", "compact", "expanded"];
    }
  }
}
