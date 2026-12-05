import { CMSThemeTokenSet, CMSBrandIdentity } from '@sitespec/adapter-framework';

/**
 * Generates custom Sanity Studio v3 theme using buildLegacyTheme
 */
export function generateSanityTheme(tokens: CMSThemeTokenSet): string {
  const primary = tokens.primary;
  const contrastText = tokens.primaryContrastText;
  const bgLight = tokens.backgroundLight || '#ffffff';
  const bgDark = tokens.backgroundDark || '#0f172a';

  return `import { buildLegacyTheme } from 'sanity';

export const studioTheme = buildLegacyTheme({
  /* Brand colors */
  '--brand-primary': '${primary}',

  /* Default button */
  '--default-button-color': '#666',
  '--default-button-primary-color': '${primary}',
  '--default-button-success-color': '#0f9d58',
  '--default-button-warning-color': '#f4b400',
  '--default-button-danger-color': '#db4437',

  /* State */
  '--state-info-color': '${primary}',
  '--state-success-color': '#0f9d58',
  '--state-warning-color': '#f4b400',
  '--state-danger-color': '#db4437',

  /* Component colors */
  '--main-navigation-color': '${bgDark}',
  '--main-navigation-color--inverted': '${contrastText}',

  '--focus-color': '${primary}'
});
`;
}

/**
 * Generates Sanity Studio custom Logo component
 */
export function generateSanityLogo(identity: CMSBrandIdentity, tokens: CMSThemeTokenSet): string {
  return `import React from 'react';

export function StudioLogo(props: any) {
  const { renderDefault, title } = props;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 8px' }}>
      <svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="32" height="32" rx="6" fill="${tokens.primary}" />
        <text
          x="50%"
          y="50%"
          dominantBaseline="central"
          textAnchor="middle"
          fill="${tokens.primaryContrastText}"
          fontSize="14"
          fontWeight="bold"
          fontFamily="system-ui, sans-serif"
        >
          ${identity.monogram}
        </text>
      </svg>
      <span style={{ fontWeight: 700, fontSize: '15px', color: 'inherit' }}>
        ${identity.brandName}
      </span>
    </div>
  );
}
`;
}

/**
 * Generates sanity.config.ts with custom branding, logo, and theme
 */
export function generateSanityConfig(options: {
  projectId: string;
  dataset: string;
  title: string;
  schemaTypes: string[];
}): string {
  const schemaImports = options.schemaTypes.map(s => `import { ${s}Schema } from './schemas/${s}';`).join('\n');
  const schemaList = options.schemaTypes.map(s => `${s}Schema`).join(', ');

  return `import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { studioTheme } from './theme';
import { StudioLogo } from './components/StudioLogo';

${schemaImports}

export default defineConfig({
  name: 'default',
  title: '${options.title}',

  projectId: process.env.SANITY_STUDIO_PROJECT_ID || '${options.projectId}',
  dataset: process.env.SANITY_STUDIO_DATASET || '${options.dataset}',

  plugins: [structureTool(), visionTool()],

  theme: studioTheme,

  studio: {
    components: {
      logo: StudioLogo,
    },
  },

  schema: {
    types: [${schemaList}],
  },
});
`;
}
