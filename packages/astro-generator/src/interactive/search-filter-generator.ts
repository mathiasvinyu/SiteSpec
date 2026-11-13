import type { GeneratedFile } from "./interactive-form-generator.js";

export class SearchFilterGenerator {
  generate(searchSpec: any): GeneratedFile[] {
    const files: GeneratedFile[] = [];

    const pageContent = `---
import DefaultLayout from "../layouts/DefaultLayout.astro";
import SearchFilter from "../components/interactive/SearchFilter.astro";

const facets = ${JSON.stringify(searchSpec.facets, null, 2)};
---

<DefaultLayout title="Search & Filter">
  <section class="section py-12">
    <div class="container mx-auto px-4">
      <SearchFilter
        targetCollection="${searchSpec.targetCollection}"
        facets={facets}
        emptyStateTitle="${searchSpec.emptyState?.title || 'No results'}"
        emptyStateMessage="${searchSpec.emptyState?.message || 'Try resetting filters'}"
      />
    </div>
  </section>
</DefaultLayout>
`;

    files.push({
      path: `src/pages/${searchSpec.targetCollection}-search.astro`,
      content: pageContent
    });

    return files;
  }
}

