import { describe, it, expect } from "vitest";
import { SearchFilterGenerator } from "../src/interactive/search-filter-generator";
import { SearchIndexBuilder } from "../src/interactive/search-index-builder";

describe("Search & Faceted Filtering", () => {
  it("builds an in-memory token index from collection items", () => {
    const builder = new SearchIndexBuilder();
    const items = [
      { id: "1", title: "Tax Strategy", category: "Advisory", slug: "tax-strategy" },
      { id: "2", title: "Audit & Assurance", category: "Compliance", slug: "audit" }
    ];

    const index = builder.build(items, ["title", "category"]);
    expect(index.length).toBe(2);
    expect(index[0].tokens).toContain("tax strategy advisory");
  });

  it("generates a search and filter page from spec", () => {
    const generator = new SearchFilterGenerator();
    const spec = {
      id: "services-filter",
      targetCollection: "services",
      searchableFields: ["title", "summary"],
      facets: [{ key: "advisory", label: "Advisory" }],
      emptyState: {
        title: "No services found",
        message: "Try searching with broader terms"
      }
    };

    const files = generator.generate(spec);
    expect(files.length).toBe(1);
    expect(files[0].path).toBe("src/pages/services-search.astro");
    expect(files[0].content).toContain("SearchFilter");
    expect(files[0].content).toContain("services");
  });
});

