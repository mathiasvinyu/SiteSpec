import { GraphNode, GraphEdge } from "@sitespec/visualization-core";

type Obj = Record<string, unknown>;
const objs = (v: unknown): Obj[] => (Array.isArray(v) ? (v.filter((x) => typeof x === "object" && x !== null) as Obj[]) : []);

type Cardinality = "1:1" | "1:N" | "N:M";

/**
 * Turns a content model into graph nodes and edges. Reads the real SiteSpec shape (`contentTypes`,
 * `relationships`, `taxonomies`) and the legacy blueprint shape (`entities`). It never invents entities:
 * a model with nothing in it yields an empty graph, which the viewer reports as such.
 */
export function adaptContentModelToGraph(contentModelDoc: Record<string, unknown>): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  // Real SiteSpec content types.
  for (const ct of objs(contentModelDoc.contentTypes)) {
    const id = String(ct.id || ct.name || "content-type");
    nodes.push({
      id,
      label: String(ct.name || id),
      category: "entity",
      attributes: objs(ct.fields).map((f) => ({
        name: String(f.label || f.id || "field"),
        type: String(f.type || "unknown"),
        required: Boolean(f.required)
      }))
    });
  }

  // Real SiteSpec relationships: manyToOne is a oneToMany read from the other end.
  const known = new Set(nodes.map((n) => n.id));
  for (const rel of objs(contentModelDoc.relationships)) {
    const source = String(rel.sourceContentTypeId || "");
    const target = String(rel.targetContentTypeId || "");
    if (!known.has(source) || !known.has(target)) continue;
    const kind = String(rel.cardinality || "");
    const reversed = kind === "manyToOne";
    const cardinality: Cardinality = kind === "oneToOne" ? "1:1" : kind === "manyToMany" ? "N:M" : "1:N";
    edges.push({
      id: String(rel.id || `${source}->${target}`),
      source: reversed ? target : source,
      target: reversed ? source : target,
      kind: "relationship",
      cardinality,
      directed: false
    });
  }

  // Legacy blueprint entities.
  for (const ent of objs(contentModelDoc.entities)) {
    const id = String(ent.name || ent.id || "Entity");
    const fields = objs(ent.fields);

    nodes.push({
      id,
      label: id,
      category: "entity",
      attributes: fields.map((f) => ({
        name: String(f.name || "field"),
        type: String(f.type || "string"),
        required: Boolean(f.required),
        referenceTo: f.referenceTo ? String(f.referenceTo) : undefined
      }))
    });

    for (const f of fields) {
      if (f.referenceTo) {
        edges.push({
          id: `${id}->${f.referenceTo}`,
          source: id,
          target: String(f.referenceTo),
          kind: "relationship",
          cardinality: (f.cardinality as Cardinality) || "1:N",
          directed: false
        });
      }
    }

    for (const r of objs(ent.relationships)) {
      if (r.target) {
        edges.push({
          id: `${id}<->${r.target}`,
          source: id,
          target: String(r.target),
          kind: "relationship",
          cardinality: (r.type as Cardinality) || "N:M",
          directed: false
        });
      }
    }
  }

  for (const tax of objs(contentModelDoc.taxonomies)) {
    const label = String(tax.pluralName || tax.name || tax.id || "Taxonomy");
    const terms = Array.isArray(tax.terms) ? tax.terms.length : 0;
    nodes.push({
      id: `tax_${tax.id || tax.name}`,
      label,
      category: "taxonomy",
      attributes: [
        { name: "hierarchical", type: tax.hierarchical ? "true" : "false" },
        ...(terms > 0 ? [{ name: "terms", type: String(terms) }] : [])
      ]
    });
  }

  return { nodes, edges };
}
