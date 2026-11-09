export class SearchIndexBuilder {
  build(collection: Array<Record<string, any>>, searchableFields: string[]) {
    return collection.map((item) => {
      const tokens = searchableFields
        .map((field) => String(item[field] || "").toLowerCase())
        .join(" ");

      return {
        id: item.id || item.slug,
        title: item.title || item.name,
        category: item.category || "General",
        slug: item.slug || "",
        tokens
      };
    });
  }
}

