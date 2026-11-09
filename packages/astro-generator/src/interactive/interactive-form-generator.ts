export interface GeneratedFile {
  path: string;
  content: string;
}

export class InteractiveFormGenerator {
  generate(formSpec: any): GeneratedFile[] {
    const files: GeneratedFile[] = [];

    // 1. Generate page wrapping the wizard
    const pageContent = `---
import DefaultLayout from "../layouts/DefaultLayout.astro";
import Wizard from "../components/interactive/Wizard.astro";

const steps = ${JSON.stringify(formSpec.steps, null, 2)};
---

<DefaultLayout title="${formSpec.title}">
  <section class="section py-12">
    <div class="container mx-auto px-4">
      <Wizard
        formId="${formSpec.id}"
        title="${formSpec.title}"
        description="${formSpec.description || ''}"
        steps={steps}
        endpoint="${formSpec.submission.target === 'webhook' ? '/api/submit-form' : formSpec.submission.endpoint}"
        successMessage="${formSpec.submission.successMessage || 'Form submitted successfully!'}"
      />
    </div>
  </section>
</DefaultLayout>
`;

    files.push({
      path: `src/pages/${formSpec.id}.astro`,
      content: pageContent
    });

    // 2. Generate API endpoint proxy for submissions
    const apiRouteContent = `import type { APIRoute } from "astro";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    return new Response(JSON.stringify({ success: true, received: body }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};
`;

    files.push({
      path: "src/pages/api/submit-form.ts",
      content: apiRouteContent
    });

    return files;
  }
}

