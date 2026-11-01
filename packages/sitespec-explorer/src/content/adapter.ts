import { GraphNode, GraphEdge } from "@sitespec/visualization-core";

export function adaptContentModelToGraph(contentModelDoc: Record<string, unknown>): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const rawEntities = (contentModelDoc.entities || []) as Array<Record<string, unknown>>;
  const rawTaxonomies = (contentModelDoc.taxonomies || []) as Array<Record<string, unknown>>;

  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  for (const ent of rawEntities) {
    const id = String(ent.name || ent.id || "Entity");
    const fields = (ent.fields || []) as Array<Record<string, unknown>>;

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

    // Extract relationships from referenceTo fields or explicit relationships
    for (const f of fields) {
      if (f.referenceTo) {
        edges.push({
          id: `${id}->${f.referenceTo}`,
          source: id,
          target: String(f.referenceTo),
          kind: "relationship",
          cardinality: (f.cardinality as "1:1" | "1:N" | "N:M") || "1:N",
          directed: false
        });
      }
    }

    const rels = (ent.relationships || []) as Array<Record<string, unknown>>;
    for (const r of rels) {
      if (r.target) {
        edges.push({
          id: `${id}<->${r.target}`,
          source: id,
          target: String(r.target),
          kind: "relationship",
          cardinality: (r.type as "1:1" | "1:N" | "N:M") || "N:M",
          directed: false
        });
      }
    }
  }

  for (const tax of rawTaxonomies) {
    const id = `tax_${tax.name || tax.id}`;
    nodes.push({
      id,
      label: String(tax.name || "Taxonomy"),
      category: "taxonomy",
      attributes: [
        { name: "hierarchical", type: tax.hierarchical ? "true" : "false" }
      ]
    });
  }

  // Fallback defaults if empty
  if (nodes.length === 0) {
    nodes.push(
      {
        id: "Services",
        label: "Services",
        category: "entity",
        attributes: [
          { name: "title", type: "string" },
          { name: "slug", type: "slug" },
          { name: "description", type: "richText" }
        ]
      },
      {
        id: "TeamMember",
        label: "Team Member",
        category: "entity",
        attributes: [
          { name: "fullName", type: "string" },
          { name: "role", type: "string" },
          { name: "bio", type: "text" }
        ]
      },
      {
        id: "Testimonial",
        label: "Testimonial",
        category: "entity",
        attributes: [
          { name: "clientName", type: "string" },
          { name: "quote", type: "text" },
          { name: "rating", type: "number" }
        ]
      }
    );

    edges.push(
      { id: "e-serv-team", source: "Services", target: "TeamMember", kind: "relationship", cardinality: "1:N", directed: false },
      { id: "e-serv-test", source: "Services", target: "Testimonial", kind: "relationship", cardinality: "1:N", directed: false }
    );
  }

  return { nodes, edges };
}

