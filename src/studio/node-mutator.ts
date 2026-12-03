import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import YAML from "yaml";
import { SpecEditor, type ApplyOptions } from "../blueprint/spec-editor.js";
import { unwrapEdit } from "./edit-errors.js";
import { NodePointer, InspectorField, InspectorNodeState } from "./types.js";

export class NodeMutator {
  private filePath: string;
  private workspaceDir: string;

  constructor(workspaceDir: string) {
    this.workspaceDir = path.resolve(workspaceDir);
    this.filePath = path.join(this.workspaceDir, "sitespec.yaml");
  }

  private findCmsDatabase(): string | null {
    const candidates = [
      path.join(this.workspaceDir, "apps/cms/payload.db"),
      path.join(this.workspaceDir, "payload.db"),
      path.join(this.workspaceDir, "demo-sites/my-headless-corp/apps/cms/payload.db"),
      path.join(this.workspaceDir, "my-headless-corp/apps/cms/payload.db")
    ];
    for (const c of candidates) {
      if (fs.existsSync(c)) return c;
    }
    return null;
  }

  private getCmsBlockRecord(pageSlug: string, blockOrder?: number, blockId?: string): Record<string, any> | null {
    const dbPath = this.findCmsDatabase();
    if (!dbPath) return null;

    try {
      const pageIdRaw = execFileSync("sqlite3", [dbPath, `SELECT id FROM pages WHERE slug = "${pageSlug}" LIMIT 1;`], { encoding: "utf8" }).trim();
      if (!pageIdRaw) return null;
      const pageId = Number(pageIdRaw);

      const blockTables = [
        "pages_blocks_hero",
        "pages_blocks_stats",
        "pages_blocks_features",
        "pages_blocks_pricing",
        "pages_blocks_faq",
        "pages_blocks_logo_cloud",
        "pages_blocks_process_steps",
        "pages_blocks_team_grid",
        "pages_blocks_contact_form",
        "pages_blocks_testimonials",
        "pages_blocks_cta",
        "pages_blocks_media_gallery",
        "pages_blocks_rich_text"
      ];

      for (const table of blockTables) {
        let whereClause = "";
        if (blockId) {
          whereClause = `_parent_id = ${pageId} AND id = "${blockId}"`;
        } else if (typeof blockOrder === "number" && blockOrder >= 0) {
          whereClause = `_parent_id = ${pageId} AND _order = ${blockOrder + 1}`;
        } else {
          continue;
        }

        const raw = execFileSync("sqlite3", [dbPath, "-json", `SELECT * FROM ${table} WHERE ${whereClause} LIMIT 1;`], { encoding: "utf8" }).trim();
        if (raw && raw !== "[]") {
          return JSON.parse(raw)[0];
        }
      }
    } catch {
      // Gracefully ignore SQLite errors if sqlite3 binary is unavailable
    }
    return null;
  }

  private syncCmsProperty(pageSlug: string, blockOrder: number | undefined, blockId: string | undefined, propertyKey: string, value: any): void {
    const dbPath = this.findCmsDatabase();
    if (!dbPath) return;

    try {
      const pageIdRaw = execFileSync("sqlite3", [dbPath, `SELECT id FROM pages WHERE slug = "${pageSlug}" LIMIT 1;`], { encoding: "utf8" }).trim();
      if (!pageIdRaw) return;
      const pageId = Number(pageIdRaw);

      const blockTables = [
        "pages_blocks_hero",
        "pages_blocks_stats",
        "pages_blocks_features",
        "pages_blocks_pricing",
        "pages_blocks_faq",
        "pages_blocks_logo_cloud",
        "pages_blocks_process_steps",
        "pages_blocks_team_grid",
        "pages_blocks_contact_form",
        "pages_blocks_testimonials",
        "pages_blocks_cta",
        "pages_blocks_media_gallery",
        "pages_blocks_rich_text"
      ];

      // Convert prop/content key to DB column name (e.g. props.primaryCta.label -> primary_cta_label, props.headline -> headline)
      const cleanKey = propertyKey.replace(/^(props|content)\./, "");
      const colName = cleanKey.replace(/\./g, "_").replace(/([A-Z])/g, "_$1").toLowerCase();

      for (const table of blockTables) {
        let whereClause = "";
        if (blockId) {
          whereClause = `_parent_id = ${pageId} AND id = "${blockId}"`;
        } else if (typeof blockOrder === "number" && blockOrder >= 0) {
          whereClause = `_parent_id = ${pageId} AND _order = ${blockOrder + 1}`;
        } else {
          continue;
        }

        const check = execFileSync("sqlite3", [dbPath, "-json", `SELECT id FROM ${table} WHERE ${whereClause} LIMIT 1;`], { encoding: "utf8" }).trim();
        if (check && check !== "[]") {
          const escapedVal = String(value).replace(/'/g, "''");
          execFileSync("sqlite3", [dbPath, `UPDATE ${table} SET "${colName}" = '${escapedVal}' WHERE ${whereClause};`]);
          return;
        }
      }
    } catch {
      // Gracefully ignore if column does not match or CMS isn't updated
    }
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
    
    // Resolve pointer path: handle both object pages (pages.home.sections.0) and array pages (pages.0.sections.0)
    let resolvedPath = [...pointer.path];
    let rawNode = doc.getIn(resolvedPath);

    if (!rawNode) {
      // Try resolving through pages array if pointer uses named page slug like ['pages', 'home', 'sections', 0]
      if (resolvedPath[0] === "pages" && typeof resolvedPath[1] === "string") {
        const pagesNode = doc.getIn(["pages"]);
        const pagesArr = typeof (pagesNode as any)?.toJSON === "function" ? (pagesNode as any).toJSON() : pagesNode;
        if (Array.isArray(pagesArr)) {
          const targetSlug = resolvedPath[1];
          const pageIndex = pagesArr.findIndex((p: any) => 
            p.slug === targetSlug || 
            (targetSlug === "home" && (p.slug === "/" || p.slug === "home" || p.isHome)) ||
            p.id === targetSlug ||
            p.id === `page-${targetSlug}`
          );
          if (pageIndex >= 0) {
            const alternativePath = ["pages", pageIndex, ...resolvedPath.slice(2)];
            rawNode = doc.getIn(alternativePath);
            if (rawNode) {
              resolvedPath = alternativePath;
              pointer.path = alternativePath;
            }
          }
        }
      }
    }

    // Try finding by section id if still not found
    if (!rawNode && pointer.id) {
      const pagesNode = doc.getIn(["pages"]);
      const pagesArr = typeof (pagesNode as any)?.toJSON === "function" ? (pagesNode as any).toJSON() : pagesNode;
      if (Array.isArray(pagesArr)) {
        for (let pIdx = 0; pIdx < pagesArr.length; pIdx++) {
          const secArr = pagesArr[pIdx]?.sections;
          if (Array.isArray(secArr)) {
            const sIdx = secArr.findIndex((s: any) => s.id === pointer.id);
            if (sIdx >= 0) {
              resolvedPath = ["pages", pIdx, "sections", sIdx];
              rawNode = doc.getIn(resolvedPath);
              pointer.path = resolvedPath;
              break;
            }
          }
        }
      }
    }

    if (!rawNode) {
      throw new Error(`Node at path ${pointer.path.join(".")} not found`);
    }

    const nodeObj = typeof (rawNode as any)?.toJSON === "function" ? (rawNode as any).toJSON() : rawNode;

    const fields: InspectorField[] = [];
    const sectionType = nodeObj.componentType || nodeObj.type || pointer.type || "Section";
    const sectionId = nodeObj.id || pointer.id || "";

    // Check if live CMS record exists with edited values in Payload
    const sectionIndex = typeof pointer.path[pointer.path.length - 1] === "number"
      ? (pointer.path[pointer.path.length - 1] as number)
      : -1;
    const pageSlug = pointer.pageSlug || (typeof pointer.path[1] === "string" ? pointer.path[1] : "home");
    const cmsRecord = this.getCmsBlockRecord(pageSlug, sectionIndex, pointer.id);

    // Generate fields from props or content object
    const propsObj = (nodeObj.props && typeof nodeObj.props === "object") ? nodeObj.props : (nodeObj.content && typeof nodeObj.content === "object") ? nodeObj.content : null;
    const propsPrefix = nodeObj.props ? "props" : "content";

    if (propsObj) {
      for (const [k, v] of Object.entries(propsObj)) {
        // Overlay current value from CMS if present
        let currentValue = v;
        if (cmsRecord) {
          if (k in cmsRecord && cmsRecord[k] !== null && cmsRecord[k] !== undefined) {
            currentValue = cmsRecord[k];
          } else if (k === "headline" && cmsRecord.heading) {
            currentValue = cmsRecord.heading;
          } else if (k === "subheadline" && cmsRecord.subheading) {
            currentValue = cmsRecord.subheading;
          }
        }

        if (typeof v === "string") {
          const isLongText = String(currentValue).length > 60 || k.toLowerCase().includes("sub") || k.toLowerCase().includes("desc");
          fields.push({
            key: `${propsPrefix}.${k}`,
            label: this.humanizeKey(k),
            type: isLongText ? "textarea" : "text",
            value: currentValue
          });
        } else if (typeof v === "boolean") {
          fields.push({
            key: `${propsPrefix}.${k}`,
            label: this.humanizeKey(k),
            type: "boolean",
            value: typeof currentValue === "boolean" ? currentValue : Boolean(currentValue)
          });
        } else if (typeof v === "number") {
          fields.push({
            key: `${propsPrefix}.${k}`,
            label: this.humanizeKey(k),
            type: "number",
            value: Number(currentValue)
          });
        } else if ((k === "primaryCta" || k === "secondaryCta" || k === "cta") && typeof v === "object" && v !== null) {
          let ctaLabel = (v as any).label;
          let ctaTarget = (v as any).href || (v as any).targetPageId || (v as any).targetUrl;

          if (cmsRecord) {
            const prefix = k === "secondaryCta" ? "secondary_cta" : (k === "primaryCta" ? "primary_cta" : "cta");
            if (cmsRecord[`${prefix}_label`]) ctaLabel = cmsRecord[`${prefix}_label`];
            if (cmsRecord[`${prefix}_url`]) ctaTarget = cmsRecord[`${prefix}_url`];
            if (cmsRecord[`${prefix}_target_page_id`]) ctaTarget = cmsRecord[`${prefix}_target_page_id`];
          }

          if (ctaLabel !== undefined) {
            fields.push({
              key: `${propsPrefix}.${k}.label`,
              label: `${this.humanizeKey(k)} Label`,
              type: "text",
              value: ctaLabel
            });
          }
          if (ctaTarget !== undefined) {
            const linkKey = (v as any).href ? "href" : "targetPageId";
            fields.push({
              key: `${propsPrefix}.${k}.${linkKey}`,
              label: `${this.humanizeKey(k)} Link/Target`,
              type: "text",
              value: ctaTarget
            });
          }
        }
      }
    }

    // Determine available variants based on section type
    const availableVariants = this.getVariantsForType(sectionType);
    let currentVariant = nodeObj.variant || "default";
    if (cmsRecord && cmsRecord.variant) {
      currentVariant = cmsRecord.variant;
    }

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

  public updateNode(nodePath: Array<string | number>, value: any, edit: ApplyOptions = {}): { success: boolean; updatedPath: string } {
    // Convert boolean / number strings if appropriate
    let parsedValue = value;
    if (value === "true") parsedValue = true;
    else if (value === "false") parsedValue = false;
    else if (typeof value === "string" && !isNaN(Number(value)) && value.trim() !== "") {
      parsedValue = Number(value);
    }

    // Every change goes through the editor: comments survive, the hash is re-stamped, an invalid edit is refused
    // and an approved spec is not edited without confirmation.
    unwrapEdit(new SpecEditor(this.filePath).mutate((doc) => doc.setIn(nodePath, parsedValue), edit));

    // Also synchronize change to CMS SQLite database if present
    try {
      // Find pageSlug and sectionIndex from nodePath
      // nodePath typically looks like ['pages', 0, 'sections', 0, 'props', 'headline'] or ['pages', 'home', ...]
      const pageKey = nodePath[1];
      let pageSlug = typeof pageKey === "string" ? pageKey : "home";
      if (typeof pageKey === "number") {
        const { doc } = this.getRawDocument();
        const pagesNode = doc.getIn(["pages"]);
        const pagesArr = typeof (pagesNode as any)?.toJSON === "function" ? (pagesNode as any).toJSON() : pagesNode;
        if (Array.isArray(pagesArr) && pagesArr[pageKey]) {
          pageSlug = pagesArr[pageKey].slug || (pagesArr[pageKey].isHome ? "home" : "home");
          if (pageSlug === "/") pageSlug = "home";
        }
      }

      const secIdxPos = nodePath.indexOf("sections");
      const blockIndex = secIdxPos >= 0 && typeof nodePath[secIdxPos + 1] === "number"
        ? (nodePath[secIdxPos + 1] as number)
        : undefined;

      const propParts = secIdxPos >= 0 ? nodePath.slice(secIdxPos + 2) : [];
      const propKey = propParts.join(".");

      if (propKey) {
        this.syncCmsProperty(pageSlug, blockIndex, undefined, propKey, parsedValue);
      }
    } catch {
      // Ignore background CMS sync failure
    }

    return {
      success: true,
      updatedPath: nodePath.join(".")
    };
  }

  public reorderNodes(pageSlug: string, fromIndex: number, toIndex: number, edit: ApplyOptions = {}): { success: boolean; newOrder: string[] } {
    let newOrder: string[] = [];
    unwrapEdit(
      new SpecEditor(this.filePath).mutate((doc) => {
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

    const newSections = typeof (sectionsNode as any)?.toJSON === "function" ? (sectionsNode as any).toJSON() : sectionsNode;
    newOrder = newSections.map((s: any) => s.id || s.type || "section");

      }, edit)
    );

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
