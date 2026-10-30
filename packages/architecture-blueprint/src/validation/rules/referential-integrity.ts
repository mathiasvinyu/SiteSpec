import type { ArchitectureBlueprint } from '../../schemas/blueprint.schema.js';
import type { ValidationDiagnostic } from '../../types/index.js';
import type { NavigationItem } from '../../schemas/navigation.schema.js';

export function validateReferentialIntegrity(blueprint: ArchitectureBlueprint): ValidationDiagnostic[] {
  const diagnostics: ValidationDiagnostic[] = [];
  const validPageIds = new Set(blueprint.pages.map(p => p.id));

  // 1. Validate parentPageId on pages
  blueprint.pages.forEach((page, index) => {
    if (page.parentPageId && !validPageIds.has(page.parentPageId)) {
      diagnostics.push({
        severity: 'error',
        code: 'ERR_REF_PARENT_PAGE_NOT_FOUND',
        path: `pages[${index}].parentPageId`,
        message: `Page '${page.id}' references non-existent parentPageId '${page.parentPageId}'.`
      });
    }
  });

  // 2. Validate navigation item targetPageIds
  function checkNavItems(items: NavigationItem[], menuPath: string) {
    items.forEach((item, itemIdx) => {
      const currentPath = `${menuPath}.items[${itemIdx}]`;
      if (item.targetPageId && !validPageIds.has(item.targetPageId)) {
        diagnostics.push({
          severity: 'error',
          code: 'ERR_REF_NAV_TARGET_NOT_FOUND',
          path: `${currentPath}.targetPageId`,
          message: `Navigation item '${item.label}' references non-existent targetPageId '${item.targetPageId}'.`
        });
      }
      if (item.children && item.children.length > 0) {
        checkNavItems(item.children, `${currentPath}.children`);
      }
    });
  }

  checkNavItems(blueprint.navigation.primary.items, 'navigation.primary');
  checkNavItems(blueprint.navigation.footer.items, 'navigation.footer');
  if (blueprint.navigation.utility) {
    checkNavItems(blueprint.navigation.utility.items, 'navigation.utility');
  }
  if (blueprint.navigation.mobile) {
    checkNavItems(blueprint.navigation.mobile.items, 'navigation.mobile');
  }

  // 3. Validate user journey steps and conversion targets
  blueprint.userJourneys.forEach((journey, jIdx) => {
    if (!validPageIds.has(journey.entryPageId)) {
      diagnostics.push({
        severity: 'error',
        code: 'ERR_REF_JOURNEY_ENTRY_NOT_FOUND',
        path: `userJourneys[${jIdx}].entryPageId`,
        message: `User journey '${journey.title}' references non-existent entryPageId '${journey.entryPageId}'.`
      });
    }

    journey.steps.forEach((step, sIdx) => {
      if (!validPageIds.has(step.pageId)) {
        diagnostics.push({
          severity: 'error',
          code: 'ERR_REF_JOURNEY_STEP_NOT_FOUND',
          path: `userJourneys[${jIdx}].steps[${sIdx}].pageId`,
          message: `User journey '${journey.title}' step ${step.stepNumber} references non-existent pageId '${step.pageId}'.`
        });
      }
    });

    if (!validPageIds.has(journey.terminalConversionAction.targetPageId)) {
      diagnostics.push({
        severity: 'error',
        code: 'ERR_REF_JOURNEY_TARGET_NOT_FOUND',
        path: `userJourneys[${jIdx}].terminalConversionAction.targetPageId`,
        message: `User journey '${journey.title}' terminal CTA references non-existent targetPageId '${journey.terminalConversionAction.targetPageId}'.`
      });
    }
  });

  // 4. Validate conversion strategy targetPageIds
  if (!validPageIds.has(blueprint.conversionStrategy.primaryGoal.targetPageId)) {
    diagnostics.push({
      severity: 'error',
      code: 'ERR_REF_CONVERSION_PRIMARY_NOT_FOUND',
      path: 'conversionStrategy.primaryGoal.targetPageId',
      message: `Primary conversion goal references non-existent targetPageId '${blueprint.conversionStrategy.primaryGoal.targetPageId}'.`
    });
  }

  blueprint.conversionStrategy.secondaryGoals.forEach((goal, gIdx) => {
    if (!validPageIds.has(goal.targetPageId)) {
      diagnostics.push({
        severity: 'error',
        code: 'ERR_REF_CONVERSION_SECONDARY_NOT_FOUND',
        path: `conversionStrategy.secondaryGoals[${gIdx}].targetPageId`,
        message: `Secondary conversion goal '${goal.name}' references non-existent targetPageId '${goal.targetPageId}'.`
      });
    }
  });

  return diagnostics;
}

