import type { ArchitectureBlueprint, PageDefinition, NavigationItem, SectionPlan, UserJourney, ConversionStrategy } from '@sitespec/architecture-blueprint';
import { BlueprintValidator } from '@sitespec/architecture-blueprint';

export type BlueprintMutationAction =
  | { type: 'ADD_PAGE'; page: PageDefinition }
  | { type: 'UPDATE_PAGE'; pageId: string; updates: Partial<PageDefinition> }
  | { type: 'DELETE_PAGE'; pageId: string }
  | { type: 'UPDATE_NAVIGATION_ITEM'; menuId: string; itemId: string; updates: Partial<NavigationItem> }
  | { type: 'UPDATE_SECTION_PLAN'; pageId: string; sectionId: string; updates: Partial<SectionPlan> }
  | { type: 'UPDATE_USER_JOURNEY'; journeyId: string; updates: Partial<UserJourney> }
  | { type: 'UPDATE_CONVERSION_STRATEGY'; strategy: Partial<ConversionStrategy> };

export interface ApprovalPayload {
  approvedBy: string;
  approvalNotes?: string;
}

export class BlueprintReviewService {
  private validator: BlueprintValidator;

  constructor() {
    this.validator = new BlueprintValidator();
  }

  public mutateBlueprint(
    blueprint: ArchitectureBlueprint,
    action: BlueprintMutationAction
  ): ArchitectureBlueprint {
    if (blueprint.metadata.status === 'approved') {
      throw new Error('Cannot mutate an approved architecture blueprint. Create a new version first.');
    }

    const updated = JSON.parse(JSON.stringify(blueprint)) as ArchitectureBlueprint;
    updated.metadata.updatedAt = new Date().toISOString();

    switch (action.type) {
      case 'ADD_PAGE':
        updated.pages.push({ ...action.page, isHumanModified: true });
        break;

      case 'UPDATE_PAGE': {
        const pageIdx = updated.pages.findIndex(p => p.id === action.pageId);
        if (pageIdx !== -1) {
          updated.pages[pageIdx] = {
            ...updated.pages[pageIdx],
            ...action.updates,
            isHumanModified: true
          };
        }
        break;
      }

      case 'DELETE_PAGE':
        updated.pages = updated.pages.filter(p => p.id !== action.pageId);
        break;

      case 'UPDATE_NAVIGATION_ITEM': {
        const menu = (updated.navigation as any)[action.menuId];
        if (menu && menu.items) {
          this.updateItemRecursive(menu.items, action.itemId, action.updates);
        }
        break;
      }

      case 'UPDATE_SECTION_PLAN': {
        const page = updated.pages.find(p => p.id === action.pageId);
        if (page) {
          const secIdx = page.sectionPlans.findIndex(s => s.id === action.sectionId);
          if (secIdx !== -1) {
            page.sectionPlans[secIdx] = {
              ...page.sectionPlans[secIdx],
              ...action.updates,
              isHumanModified: true
            };
          }
        }
        break;
      }

      case 'UPDATE_USER_JOURNEY': {
        const jIdx = updated.userJourneys.findIndex(j => j.id === action.journeyId);
        if (jIdx !== -1) {
          updated.userJourneys[jIdx] = {
            ...updated.userJourneys[jIdx],
            ...action.updates,
            isHumanModified: true
          };
        }
        break;
      }

      case 'UPDATE_CONVERSION_STRATEGY':
        updated.conversionStrategy = {
          ...updated.conversionStrategy,
          ...action.strategy
        };
        break;
    }

    return updated;
  }

  public approveBlueprint(
    blueprint: ArchitectureBlueprint,
    approval: ApprovalPayload
  ): ArchitectureBlueprint {
    const report = this.validator.validate(blueprint);
    if (!report.isValid) {
      throw new Error(`Cannot approve blueprint with validation errors: ${report.errors.map(e => e.message).join('; ')}`);
    }

    const approved = JSON.parse(JSON.stringify(blueprint)) as ArchitectureBlueprint;
    approved.metadata.status = 'approved';
    approved.metadata.updatedAt = new Date().toISOString();
    approved.metadata.approval = {
      approvedBy: approval.approvedBy,
      approvedAt: new Date().toISOString(),
      approvalNotes: approval.approvalNotes
    };

    return approved;
  }

  private updateItemRecursive(items: NavigationItem[], targetId: string, updates: Partial<NavigationItem>): boolean {
    for (let i = 0; i < items.length; i++) {
      if (items[i].id === targetId) {
        items[i] = { ...items[i], ...updates };
        return true;
      }
      if (items[i].children && items[i].children!.length > 0) {
        if (this.updateItemRecursive(items[i].children!, targetId, updates)) {
          return true;
        }
      }
    }
    return false;
  }
}

