import type { ProposedOperation } from '@sitespec/change-planner';

/**
 * Creates an in-memory clone of a SiteSpec specification and applies ProposedOperation[]
 * to generate a virtual proposed specification without mutating any files on disk.
 */
export function generateVirtualSpec(baselineSpec: any, operations: ProposedOperation[]): any {
  const virtualSpec = JSON.parse(JSON.stringify(baselineSpec || {}));

  if (!virtualSpec.blueprints) {
    virtualSpec.blueprints = {
      businessProfile: {},
      architecture: { pages: [], navigation: { items: [] } },
      contentModel: { entities: [], taxonomies: [] },
      designSystem: { tokens: {} }
    };
  }

  const bp = virtualSpec.blueprints;
  if (!bp.architecture) bp.architecture = { pages: [], navigation: { items: [] } };
  if (!bp.architecture.pages) bp.architecture.pages = [];
  if (!bp.architecture.navigation) bp.architecture.navigation = { items: [] };
  if (!bp.architecture.navigation.items) bp.architecture.navigation.items = [];

  if (!bp.contentModel) bp.contentModel = { entities: [], taxonomies: [] };
  if (!bp.contentModel.entities) bp.contentModel.entities = [];
  if (!bp.contentModel.taxonomies) bp.contentModel.taxonomies = [];

  if (!bp.designSystem) bp.designSystem = { tokens: {} };
  if (!bp.designSystem.tokens) bp.designSystem.tokens = {};

  for (const op of operations) {
    const target = op.target.toLowerCase();
    const action = op.action.toLowerCase();
    const payload = op.payload as any;

    if (target.includes('architecture.pages')) {
      if (action === 'add') {
        bp.architecture.pages.push(payload);
      } else if (action === 'remove') {
        bp.architecture.pages = bp.architecture.pages.filter(
          (p: any) => p.id !== payload.id && p.slug !== payload.slug
        );
      } else if (action === 'modify') {
        const idx = bp.architecture.pages.findIndex((p: any) => p.id === payload.id);
        if (idx >= 0) bp.architecture.pages[idx] = { ...bp.architecture.pages[idx], ...payload };
      }
    } else if (target.includes('architecture.navigation')) {
      if (action === 'add') {
        bp.architecture.navigation.items.push(payload);
      } else if (action === 'remove') {
        bp.architecture.navigation.items = bp.architecture.navigation.items.filter(
          (n: any) => n.id !== payload.id && n.targetPageId !== payload.targetPageId
        );
      }
    } else if (target.includes('contentmodel.entities')) {
      if (action === 'add') {
        bp.contentModel.entities.push(payload);
      } else if (action === 'remove') {
        bp.contentModel.entities = bp.contentModel.entities.filter((e: any) => e.id !== payload.id);
      } else if (action === 'modify') {
        const idx = bp.contentModel.entities.findIndex((e: any) => e.id === payload.id);
        if (idx >= 0) bp.contentModel.entities[idx] = { ...bp.contentModel.entities[idx], ...payload };
      }
    } else if (target.includes('contentmodel.taxonomies')) {
      if (action === 'add') {
        bp.contentModel.taxonomies.push(payload);
      } else if (action === 'remove') {
        bp.contentModel.taxonomies = bp.contentModel.taxonomies.filter((t: any) => t.id !== payload.id);
      }
    } else if (target.includes('designsystem.tokens.colors')) {
      if (action === 'modify') {
        bp.designSystem.tokens.colors = {
          ...(bp.designSystem.tokens.colors || {}),
          ...payload
        };
      }
    } else if (target.includes('designsystem.tokens.typography')) {
      if (action === 'modify') {
        bp.designSystem.tokens.typography = {
          ...(bp.designSystem.tokens.typography || {}),
          ...payload
        };
      }
    }
  }

  return virtualSpec;
}

