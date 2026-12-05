import { Accelerator, AcceleratorScope, ValidationResult } from '@sitespec/accelerator-framework';
import { validateAccelerator } from '@sitespec/accelerator-validation';
import { IAcceleratorRegistryBackend, MemoryRegistryBackend, SearchCriteria } from './memory-backend.js';

export class AcceleratorRegistry {
  constructor(private backend: IAcceleratorRegistryBackend = new MemoryRegistryBackend()) {}

  public async register(accelerator: Accelerator): Promise<ValidationResult> {
    const val = validateAccelerator(accelerator);
    if (!val.valid) {
      return val;
    }
    await this.backend.save(accelerator);
    return val;
  }

  public async resolve(id: string, version?: string): Promise<Accelerator> {
    const acc = await this.backend.get(id, version);
    if (!acc) {
      throw new Error(`Accelerator '${id}${version ? `@${version}` : ''}' not found in registry.`);
    }
    return acc;
  }

  public async list(scope?: AcceleratorScope): Promise<Accelerator[]> {
    return this.backend.list(scope);
  }

  public async search(criteria: SearchCriteria): Promise<Accelerator[]> {
    let accelerators = await this.backend.list();

    if (criteria.scope && criteria.scope.length > 0) {
      const scopeSet = new Set(criteria.scope);
      accelerators = accelerators.filter(a => scopeSet.has(a.scope));
    }

    if (criteria.industry && criteria.industry.length > 0) {
      const indSet = new Set(criteria.industry.map(i => i.toLowerCase()));
      accelerators = accelerators.filter(a =>
        a.industry?.some(ind => indSet.has(ind.toLowerCase()))
      );
    }

    if (criteria.tags && criteria.tags.length > 0) {
      const tagSet = new Set(criteria.tags.map(t => t.toLowerCase()));
      accelerators = accelerators.filter(a =>
        a.metadata.tags.some(tag => tagSet.has(tag.toLowerCase()))
      );
    }

    if (criteria.query) {
      const q = criteria.query.toLowerCase();
      accelerators = accelerators.filter(a =>
        a.name.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q)
      );
    }

    if (criteria.limit && criteria.limit > 0) {
      return accelerators.slice(0, criteria.limit);
    }

    return accelerators;
  }

  public async delete(id: string, version?: string): Promise<boolean> {
    return this.backend.delete(id, version);
  }
}

