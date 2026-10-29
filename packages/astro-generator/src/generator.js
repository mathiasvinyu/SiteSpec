import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAndValidateSpec } from './pipeline/01-load-spec.js';
import { resolveTokensToCss } from './pipeline/02-resolve-tokens.js';
import { resolveRoutes } from './pipeline/03-resolve-routes.js';
import { resolveNavigation } from './pipeline/04-resolve-nav.js';
import { renderAstroPage } from './pipeline/06-resolve-comps.js';
import { emitProjectFiles } from './pipeline/07-emit-files.js';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export async function generateAstroSite(spec, options) {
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
    const files = [];
    // 2. Read template configs
    const templatesDir = path.join(__dirname, 'templates');
    const registryTemplatesDir = path.join(__dirname, 'registry/templates');
    const readTemplate = (subpath) => {
        return fs.readFileSync(path.join(templatesDir, subpath), 'utf8');
    };
    const readRegistryTemplate = (filename) => {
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
        filePath: 'src/styles/global.css',
        content: readTemplate('styles/global.css.template')
    });
    // Base Layouts & Components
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
    files.push({
        filePath: 'src/components/BaseHead.astro',
        content: readTemplate('components/BaseHead.astro.template')
    });
    files.push({
        filePath: 'src/components/navigation/Header.astro',
        content: readTemplate('components/Header.astro.template')
    });
    files.push({
        filePath: 'src/components/navigation/Footer.astro',
        content: readTemplate('components/Footer.astro.template')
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
        'RichText.astro'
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
    const routesGenerated = [];
    for (const route of routes) {
        const pageContent = renderAstroPage(route);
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
