import type { GeneratedFile } from "./interactive-form-generator.js";

export class PortalBlueprintGenerator {
  generate(portalSpec: any): GeneratedFile[] {
    const files: GeneratedFile[] = [];

    // Generate middleware guard
    const middlewareContent = `import { defineMiddleware } from "astro:middleware";

export const onRequest = defineMiddleware(async ({ url, cookies, redirect }, next) => {
  if (url.pathname.startsWith("${portalSpec.baseRoute}")) {
    const session = cookies.get("sitespec_session");
    if (!session || !session.value) {
      return redirect("${portalSpec.authGuard?.loginPath || '/login'}?redirect=" + encodeURIComponent(url.pathname));
    }
  }
  return next();
});
`;

    files.push({
      path: "src/middleware.ts",
      content: middlewareContent
    });

    // Generate portal views
    for (const view of portalSpec.views || []) {
      const routePath = view.route === "/" ? "index" : view.route.replace(/^\//, "");
      const viewContent = `---
import PortalLayout from "../layouts/PortalLayout.astro";

const navigation = ${JSON.stringify(portalSpec.navigation, null, 2)};
const widgets = ${JSON.stringify(view.widgets, null, 2)};
---

<PortalLayout
  title="${view.title}"
  navigation={navigation}
  widgets={widgets}
/>
`;

      files.push({
        path: `src/pages${portalSpec.baseRoute}/${routePath}.astro`,
        content: viewContent
      });
    }

    return files;
  }
}

