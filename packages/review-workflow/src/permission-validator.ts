import {
  ReviewerRole,
  isActionPermitted,
  GovernanceAction,
  GovernanceValidationError
} from '@sitespec/governance-model';

export class PermissionValidator {
  /**
   * Asserts whether a role can execute a specific action.
   */
  static validate(role: ReviewerRole, action: GovernanceAction, context?: string): void {
    if (!isActionPermitted(role, action)) {
      throw new GovernanceValidationError(
        `Permission denied: Role '${role}' is not authorized to perform action '${action}'${
          context ? ` on ${context}` : ''
        }.`
      );
    }
  }

  /**
   * Asserts author cannot approve their own work unless administrative override is provided
   */
  static validateAuthorSelfApproval(authorId: string, actorId: string, role: ReviewerRole): void {
    if (authorId === actorId && role !== ReviewerRole.ADMINISTRATOR) {
      throw new GovernanceValidationError(
        `Separation of duties violation: Author '${actorId}' cannot approve their own specification.`
      );
    }
  }
}

