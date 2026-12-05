import { VisibilityScope } from "@sitespec/marketplace-core";

export interface LibraryPolicy {
  allowPublicPromotion: boolean;
  requireMandatoryReviews: boolean;
  minApprovers: number;
}

export interface UserContext {
  userId: string;
  organizationId?: string;
  teamIds?: string[];
  role: "admin" | "member" | "guest";
}

export class LibraryAccessPolicy {
  canAccess(scope: VisibilityScope, assetOrgId?: string, assetTeamId?: string, user?: UserContext): boolean {
    if (scope === "global") return true;
    if (!user) return false;

    if (scope === "organization") {
      return !!assetOrgId && user.organizationId === assetOrgId;
    }

    if (scope === "team") {
      return (
        !!assetOrgId &&
        user.organizationId === assetOrgId &&
        !!assetTeamId &&
        !!user.teamIds?.includes(assetTeamId)
      );
    }

    return false;
  }
}

