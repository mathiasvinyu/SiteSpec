import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { studioTheme } from './theme';
import { StudioLogo } from './components/StudioLogo';

import { serviceSchema } from './schemas/service';
import { case-studySchema } from './schemas/case-study';
import { team-memberSchema } from './schemas/team-member';
import { testimonialSchema } from './schemas/testimonial';
import { locationSchema } from './schemas/location';

export default defineConfig({
  name: 'default',
  title: 'Veridian Peak Advisory',

  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'sitespec-project',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',

  plugins: [structureTool(), visionTool()],

  theme: studioTheme,

  studio: {
    components: {
      logo: StudioLogo,
    },
  },

  schema: {
    types: [serviceSchema, case-studySchema, team-memberSchema, testimonialSchema, locationSchema],
  },
});
