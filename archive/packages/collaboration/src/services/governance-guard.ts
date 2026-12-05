export class GovernanceGuard {
  public static canApprove(role: string): boolean {
    return role === 'Approver' || role === 'Administrator';
  }

  public static canComment(role: string): boolean {
    return role !== 'Observer';
  }

  public static canCloseSession(role: string, isHost: boolean): boolean {
    return role === 'Administrator' || isHost;
  }
}

