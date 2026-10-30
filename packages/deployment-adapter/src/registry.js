export class DeploymentAdapterRegistry {
    adapters = new Map();
    register(adapter) {
        if (this.adapters.has(adapter.providerId)) {
            throw new Error(`Deployment adapter already registered for provider: ${adapter.providerId}`);
        }
        this.adapters.set(adapter.providerId, adapter);
    }
    get(providerId) {
        return this.adapters.get(providerId);
    }
    has(providerId) {
        return this.adapters.has(providerId);
    }
    list() {
        return Array.from(this.adapters.keys());
    }
    clear() {
        this.adapters.clear();
    }
}
export const defaultDeploymentRegistry = new DeploymentAdapterRegistry();
//# sourceMappingURL=registry.js.map