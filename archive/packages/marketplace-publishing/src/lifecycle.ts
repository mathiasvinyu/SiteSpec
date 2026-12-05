import { AssetLifecycleStatus } from "@sitespec/marketplace-core";

const VALID_TRANSITIONS: Record<AssetLifecycleStatus, AssetLifecycleStatus[]> = {
  draft: ["under-review"],
  "under-review": ["approved", "draft"],
  approved: ["published"],
  published: ["deprecated"],
  deprecated: []
};

export class LifecycleStateMachine {
  canTransition(current: AssetLifecycleStatus, target: AssetLifecycleStatus): boolean {
    const allowed = VALID_TRANSITIONS[current] || [];
    return allowed.includes(target);
  }

  assertTransition(current: AssetLifecycleStatus, target: AssetLifecycleStatus): void {
    if (!this.canTransition(current, target)) {
      throw new Error(
        `Invalid lifecycle transition from '${current}' to '${target}'. Allowed transitions: ${
          VALID_TRANSITIONS[current].join(", ") || "none"
        }`
      );
    }
  }
}

