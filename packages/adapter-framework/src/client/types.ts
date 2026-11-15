export interface CMSClientConfig {
  baseUrl: string;
  timeoutMs?: number;
  apiKey?: string;
}

export interface ICMSClient {
  getCollection<T>(collectionSlug: string, fallback?: T[]): Promise<T[]>;
  getItem<T>(collectionSlug: string, itemSlug: string, fallback?: T): Promise<T | null>;
  getGlobal<T>(globalSlug: string, fallback?: T): Promise<T | null>;
}
