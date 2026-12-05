import { Accelerator } from '@sitespec/accelerator-framework';

export function suggestModularAddons(profileIndustry: string, matchedAccelerator: Accelerator): string[] {
  const addons: string[] = [];

  const ind = profileIndustry.toLowerCase();
  if (ind.includes('health') || ind.includes('vet') || ind.includes('clinic')) {
    addons.push('modular:emergency-triage-flow');
    addons.push('modular:patient-portal-auth');
  }
  if (ind.includes('saas') || ind.includes('software')) {
    addons.push('modular:roi-calculator');
    addons.push('modular:interactive-product-tour');
  }
  if (ind.includes('legal') || ind.includes('accounting') || ind.includes('finance')) {
    addons.push('modular:confidential-consultation-scheduler');
    addons.push('modular:secure-client-document-upload');
  }

  return addons;
}

