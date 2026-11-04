import type { BaseAdapter, FrontendAdapter, CMSAdapter, DeploymentAdapter, AdapterCategory } from './adapter-contracts.js';

export interface AdapterRegistryQuery {
  category?: AdapterCategory;
  capability?: string;
}

export interface AdapterRegistry {
  register(adapter: BaseAdapter): void;
  get(id: string): BaseAdapter | undefined;
  getFrontend(id: string): FrontendAdapter | undefined;
  getCMS(id: string): CMSAdapter | undefined;
  getDeployment(id: string): DeploymentAdapter | undefined;
  list(query?: AdapterRegistryQuery): BaseAdapter[];
  listFrontend(): FrontendAdapter[];
  listCMS(): CMSAdapter[];
  listDeployment(): DeploymentAdapter[];
  has(id: string): boolean;
  clear(): void;
}

