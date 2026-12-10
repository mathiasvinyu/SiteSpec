import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { GenerateOptions, GenerationResult, SiteSpec } from './types.js';
import { loadAndValidateSpec } from './pipeline/01-load-spec.js';
import { buildGoogleFontsUrl, resolveTokensToCss } from './pipeline/02-resolve-tokens.js';
import { resolveRoutes } from './pipeline/03-resolve-routes.js';
import { resolveNavigation } from './pipeline/04-resolve-nav.js';
import { renderAstroPage } from './pipeline/06-resolve-comps.js';
import { generatePayloadClientModule } from './pipeline/07-payload-client.js';
import { generatePreviewEndpoint, generateExitPreviewEndpoint } from './generators/preview-api.js';
import { generateBlockDispatcherTemplate } from './interactive/templates/block-dispatcher.js';
import { generateLivePreviewListenerTemplate } from './interactive/templates/live-preview-listener.js';
import { generateCMSImageTemplate } from './interactive/templates/cms-image.js';
import { generateIconTemplate } from './interactive/templates/icon.js';
import { generateToastContainerTemplate } from './interactive/templates/toast-container.js';
import { emitProjectFiles, type EmitFileEntry } from './pipeline/07-emit-files.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function generateAstroSite(
  spec: SiteSpec,
  options: GenerateOptions
): Promise<GenerationResult> {
  const startTime = Date.now();
  const outDir = path.resolve(options.outDir);
  const projectName = options.projectName || spec.site?.id || 'sitespec-astro-site';

  // 1. Load & validate spec
  const loaded = loadAndValidateSpec(spec);
  if (!loaded.isValid) {
    return {
      success: false,
      outDir,
      filesWritten: [],
      filesRemoved: [],
      routesGenerated: [],
      diagnostics: loaded.diagnostics,
      durationMs: Date.now() - startTime
    };
  }

  const files: EmitFileEntry[] = [];

  // 2. Read template configs
  const templatesDir = path.join(__dirname, 'templates');
  const registryTemplatesDir = path.join(__dirname, 'registry/templates');

  const readTemplate = (subpath: string) => {
    return fs.readFileSync(path.join(templatesDir, subpath), 'utf8');
  };

  const readRegistryTemplate = (filename: string) => {
    return fs.readFileSync(path.join(registryTemplatesDir, filename), 'utf8');
  };

  // Config files
  files.push({
    filePath: 'astro.config.mjs',
    content: readTemplate('config/astro.config.mjs.template')
  });

  const pkgJsonContent = readTemplate('config/package.json.template')
    .replace('{{PROJECT_NAME}}', projectName);
  files.push({
    filePath: 'package.json',
    content: pkgJsonContent
  });

  files.push({
    filePath: 'tsconfig.json',
    content: readTemplate('config/tsconfig.json.template')
  });

  // Styles
  files.push({
    filePath: 'src/styles/reset.css',
    content: readTemplate('styles/reset.css')
  });
  files.push({
    filePath: 'src/styles/tokens.css',
    content: resolveTokensToCss(spec)
  });
  files.push({
    filePath: 'src/styles/tailwind.css',
    content: readTemplate('styles/tailwind.css')
  });
  files.push({
    filePath: 'src/styles/global.css',
    content: readTemplate('styles/global.css.template')
  });

  // Base Layouts & Components
  files.push({
    filePath: 'src/components/preview/LivePreviewListener.astro',
    content: generateLivePreviewListenerTemplate()
  });
  files.push({
    filePath: 'src/components/media/CMSImage.astro',
    content: generateCMSImageTemplate()
  });
  files.push({
    filePath: 'src/components/media/Icon.astro',
    content: generateIconTemplate()
  });
  files.push({
    filePath: 'src/components/ui/ToastContainer.astro',
    content: generateToastContainerTemplate()
  });
  files.push({
    filePath: 'src/layouts/DefaultLayout.astro',
    content: readTemplate('layouts/DefaultLayout.astro.template')
  });
  files.push({
    filePath: 'src/layouts/LandingLayout.astro',
    content: readTemplate('layouts/LandingLayout.astro.template')
  });
  files.push({
    filePath: 'src/layouts/ContentLayout.astro',
    content: readTemplate('layouts/ContentLayout.astro.template')
  });
  const googleFontsUrl = buildGoogleFontsUrl(spec);
  const googleFontsLink = googleFontsUrl
    ? `<link rel="preconnect" href="https://fonts.googleapis.com" />\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n<link rel="stylesheet" href="${googleFontsUrl}" />`
    : '';
  files.push({
    filePath: 'src/components/BaseHead.astro',
    content: readTemplate('components/BaseHead.astro.template').replace('{{GOOGLE_FONTS_LINK}}', googleFontsLink)
  });
  files.push({
    filePath: 'src/components/navigation/Header.astro',
    content: readTemplate('components/Header.astro.template')
  });
  files.push({
    filePath: 'src/components/navigation/ThemeToggle.astro',
    content: readTemplate('components/ThemeToggle.astro.template')
  });
  files.push({
    filePath: 'src/components/navigation/Footer.astro',
    content: readTemplate('components/Footer.astro.template')
  });

  // Dynamic Block Dispatcher Component
  files.push({
    filePath: 'src/components/registry/BlockDispatcher.astro',
    content: generateBlockDispatcherTemplate()
  });

  // Registry Components
  const registryFiles = [
    'Hero.astro',
    'FeatureGrid.astro',
    'SplitContent.astro',
    'Stats.astro',
    'Testimonials.astro',
    'FAQ.astro',
    'CTA.astro',
    'ContactForm.astro',
    'RichText.astro',
    'PricingTable.astro',
    'ComparisonMatrix.astro',
    'MediaGallery.astro',
    'LogoTicker.astro',
    'TeamGrid.astro',
    'ProcessSteps.astro'
  ];
  for (const regFile of registryFiles) {
    files.push({
      filePath: `src/components/registry/${regFile}`,
      content: readRegistryTemplate(regFile)
    });
  }

  // 3. Resolve routes & render pages
  const routes = resolveRoutes(spec);
  const navigation = resolveNavigation(spec, routes);

  // Data
  files.push({
    filePath: 'src/data/navigation.json',
    content: JSON.stringify(navigation, null, 2)
  });

  // Emit mock hydrated collection dataset
  const mockDataset: Record<string, any[]> = {};
  for (const route of routes) {
    if (route.collectionSlug && route.mockRecords) {
      mockDataset[route.collectionSlug] = route.mockRecords.map(r => ({
        ...r.params,
        ...(r.props || {})
      }));
    }
  }
  files.push({
    filePath: 'src/data/mock-content.json',
    content: JSON.stringify(mockDataset, null, 2)
  });

  // 3b. Headless CMS Client & Environment configuration
  const hasCollections = Object.keys(mockDataset).length > 0 || ((spec as any).contentModel?.contentTypes?.length > 0);
  const shouldEmitPayloadClient = options.cms === 'payload' || (options.cms !== 'none' && hasCollections);

  if (shouldEmitPayloadClient) {
    files.push({
      filePath: 'src/lib/payload-client.ts',
      content: generatePayloadClientModule()
    });

    files.push({
      filePath: '.env.example',
      content: `# Payload CMS API Configuration
PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000
PAYLOAD_API_KEY=
PREVIEW_SECRET=sitespec-preview-secret
`
    });

    // Preview Mode API Endpoints
    files.push({
      filePath: 'src/pages/api/preview.ts',
      content: generatePreviewEndpoint()
    });

    files.push({
      filePath: 'src/pages/api/exit-preview.ts',
      content: generateExitPreviewEndpoint()
    });
  }

  const routeMap = new Map<string, string>(routes.map((r) => [r.pageId, r.canonicalPath]));
  const routesGenerated: string[] = [];

  for (const route of routes) {
    const pageContent = renderAstroPage(route, shouldEmitPayloadClient, routeMap);
    files.push({
      filePath: route.filePath,
      content: pageContent
    });
    routesGenerated.push(route.canonicalPath);
  }

  // 4. Emit project files
  const specId = spec.metadata?.id || 'sitespec';
  const specRevision = spec.metadata?.version || '1.0.0';
  const syncResult = emitProjectFiles(outDir, files, specId, specRevision);

  return {
    success: true,
    outDir,
    filesWritten: syncResult.filesWritten,
    filesRemoved: syncResult.filesRemoved,
    routesGenerated,
    diagnostics: loaded.diagnostics,
    durationMs: Date.now() - startTime
  };
}
