import { VeterinaryClinicAccelerator } from './veterinary/index.js';
import { AccountingFirmAccelerator } from './accounting/index.js';
import { LawFirmAccelerator } from './legal/index.js';
import { B2BSaaSAccelerator } from './saas/index.js';
import { HealthcarePracticeAccelerator } from './healthcare/index.js';
import { ConstructionBuilderAccelerator } from './construction/index.js';
import { MarketingAgencyAccelerator } from './agency/index.js';
import { EducationAcademyAccelerator } from './education/index.js';

export * from './veterinary/index.js';
export * from './accounting/index.js';
export * from './legal/index.js';
export * from './saas/index.js';
export * from './healthcare/index.js';
export * from './construction/index.js';
export * from './agency/index.js';
export * from './education/index.js';

export const BUILTIN_ACCELERATORS = [
  VeterinaryClinicAccelerator,
  AccountingFirmAccelerator,
  LawFirmAccelerator,
  B2BSaaSAccelerator,
  HealthcarePracticeAccelerator,
  ConstructionBuilderAccelerator,
  MarketingAgencyAccelerator,
  EducationAcademyAccelerator
];
