import type { StarterKit, StarterKitSummary } from '../types.js';
import { b2bSaasStarterKit } from './saas.js';
import { professionalServicesStarterKit } from './professional-services.js';

export const STARTER_KITS: StarterKit[] = [
  b2bSaasStarterKit,
  professionalServicesStarterKit,
];

/**
 * Returns summaries of all available Starter Kits.
 */
export function listStarterKits(): StarterKitSummary[] {
  return STARTER_KITS.map((kit) => ({
    id: kit.id,
    name: kit.name,
    description: kit.description,
    industry: kit.industry,
    tags: kit.tags,
    pageCount: kit.pages.length,
  }));
}

/**
 * Retrieves a full Starter Kit blueprint by its canonical identifier.
 */
export function getStarterKit(id: string): StarterKit | undefined {
  return STARTER_KITS.find((kit) => kit.id === id);
}
