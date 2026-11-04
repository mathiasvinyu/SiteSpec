import type {
  BaseAdapter,
  FrontendAdapter,
  CMSAdapter,
  DeploymentAdapter,
  AdapterCategory
} from '@sitespec/adapter-framework';

export interface AdapterRegistryQuery {
  category?: AdapterCategory;
  capability?: string;
}

export class AdapterRegistry {
  private adapters = new Map<string, BaseAdapter>();

  public register(adapter: BaseAdapter): void {
    if (!adapter.id || !adapter.category) {
      throw new Error(`Invalid adapter registration: missing id or category.`);
    }
    this.adapters.set(adapter.id, adapter);
  }

  public get(id: string): BaseAdapter | undefined {
    return this.adapters.get(id);
  }

  public getFrontend(id: string): FrontendAdapter | undefined {
    const adapter = this.adapters.get(id);
    if (adapter && adapter.category === 'frontend') {
      return adapter as FrontendAdapter;
    }
    return undefined;
  }

  public getCMS(id: string): CMSAdapter | undefined {
    const adapter = this.adapters.get(id);
    if (adapter && adapter.category === 'cms') {
      return adapter as CMSAdapter;
    }
    return undefined;
  }

  public getDeployment(id: string): DeploymentAdapter | undefined {
    const adapter = this.adapters.get(id);
    if (adapter && adapter.category === 'deployment') {
      return adapter as DeploymentAdapter;
    }
    return undefined;
  }

  public list(query?: AdapterRegistryQuery): BaseAdapter[] {
    let result = Array.from(this.adapters.values());
    if (query?.category) {
      result = result.filter((a) => a.category === query.category);
    }
    if (query?.capability) {
      const capKey = query.capability;
      result = result.filter((a) => {
        const caps = a.capabilities as Record<string, unknown>;
        return Boolean(caps && caps[capKey]);
      });
    }
    return result;
  }

  public listFrontend(): FrontendAdapter[] {
    return this.list({ category: 'frontend' }) as FrontendAdapter[];
  }

  public listCMS(): CMSAdapter[] {
    return this.list({ category: 'cms' }) as CMSAdapter[];
  }

  public listDeployment(): DeploymentAdapter[] {
    return this.list({ category: 'deployment' }) as DeploymentAdapter[];
  }

  public has(id: string): boolean {
    return this.adapters.has(id);
  }

  public unregister(id: string): boolean {
    return this.adapters.delete(id);
  }

  public clear(): void {
    this.adapters.clear();
  }
}

