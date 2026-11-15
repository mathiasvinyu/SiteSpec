import { buildLegacyTheme } from 'sanity';

export const studioTheme = buildLegacyTheme({
  /* Brand colors */
  '--brand-primary': '#0D3328',

  /* Default button */
  '--default-button-color': '#666',
  '--default-button-primary-color': '#0D3328',
  '--default-button-success-color': '#0f9d58',
  '--default-button-warning-color': '#f4b400',
  '--default-button-danger-color': '#db4437',

  /* State */
  '--state-info-color': '#0D3328',
  '--state-success-color': '#0f9d58',
  '--state-warning-color': '#f4b400',
  '--state-danger-color': '#db4437',

  /* Component colors */
  '--main-navigation-color': '#0f172a',
  '--main-navigation-color--inverted': '#ffffff',

  '--focus-color': '#0D3328'
});
