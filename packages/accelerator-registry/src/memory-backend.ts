import { Accelerator, AcceleratorScope, ValidationResult } from '@sitespec/accelerator-framework';

export interface SearchCriteria {
  query?: string;
  industry?: string[];
  scope?: AcceleratorScope[];
  tags?: string[];
  limit?: number;
}

export interface IAcceleratorRegistryBackend {
  save(accelerator: Accelerator): Promise<void>;
  get(id: string, version?: string): Promise<Accelerator | undefined>;
  list(scope?: AcceleratorScope): Promise<Accelerator[]>;
  delete(id: string, version?: string): Promise<boolean>;
}

export class MemoryRegistryBackend implements IAcceleratorRegistryBackend {
  private store = new Map<string, Accelerator>();

  private makeKey(id: string, version?: string): string {
    return version ? `${id}@${version}` : id;
  }

  public async save(accelerator: Accelerator): Promise<void> {
    const specificKey = `${accelerator.id}@${accelerator.version}`;
    this.store.set(specificKey, accelerator);
    // Also update default latest key
    this.store.set(accelerator.id, accelerator);
  }

  public async get(id: string, version?: string): Promise<Accelerator | undefined> {
    if (version) {
      return this.store.get(`${id}@${version}`);
    }
    return this.store.get(id);
  }

  public async list(scope?: AcceleratorScope): Promise<Accelerator[]> {
    const unique = new Map<string, Accelerator>();
    for (const [key, acc] of this.store.entries()) {
      if (!key.includes('@')) {
        if (!scope || acc.scope === scope) {
          unique.set(acc.id, acc);
        }
      }
    }
    return Array.from(unique.values());
  }

  public async delete(id: string, version?: string): Promise<boolean> {
    if (version) {
      return this.store.delete(`${id}@${version}`);
    }
    let deleted = false;
    for (const key of Array.from(this.store.keys())) {
      if (key === id || key.startsWith(`${id}@`)) {
        this.store.delete(key);
        deleted = true;
      }
    }
    return deleted;
  }
}

