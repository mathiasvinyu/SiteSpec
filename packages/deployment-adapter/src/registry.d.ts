import { DeploymentAdapter } from './types.js';
export declare class DeploymentAdapterRegistry {
    private adapters;
    register(adapter: DeploymentAdapter): void;
    get(providerId: string): DeploymentAdapter | undefined;
    has(providerId: string): boolean;
    list(): string[];
    clear(): void;
}
export declare const defaultDeploymentRegistry: DeploymentAdapterRegistry;
//# sourceMappingURL=registry.d.ts.map