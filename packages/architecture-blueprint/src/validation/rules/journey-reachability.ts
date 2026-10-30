import type { ArchitectureBlueprint } from '../../schemas/blueprint.schema.js';
import type { ValidationDiagnostic } from '../../types/index.js';

export function validateJourneyReachability(blueprint: ArchitectureBlueprint): ValidationDiagnostic[] {
  const diagnostics: ValidationDiagnostic[] = [];

  // 1. Validate that each user journey has at least 1 step leading toward conversion
  blueprint.userJourneys.forEach((journey, index) => {
    if (journey.steps.length === 0) {
      diagnostics.push({
        severity: 'error',
        code: 'ERR_JOURNEY_NO_STEPS',
        path: `userJourneys[${index}].steps`,
        message: `User journey '${journey.title}' contains zero steps.`
      });
    }

    // Check step numbers are continuous (1, 2, 3...)
    journey.steps.forEach((step, sIdx) => {
      if (step.stepNumber !== sIdx + 1) {
        diagnostics.push({
          severity: 'warning',
          code: 'WARN_JOURNEY_STEP_NUMBERING',
          path: `userJourneys[${index}].steps[${sIdx}].stepNumber`,
          message: `Journey '${journey.title}' step at index ${sIdx} has stepNumber ${step.stepNumber}, expected ${sIdx + 1}.`
        });
      }
    });

    // Check terminal conversion target reaches a conversion action
    if (!journey.terminalConversionAction || !journey.terminalConversionAction.targetPageId) {
      diagnostics.push({
        severity: 'error',
        code: 'ERR_JOURNEY_NO_TERMINAL_ACTION',
        path: `userJourneys[${index}].terminalConversionAction`,
        message: `User journey '${journey.title}' is missing a terminal conversion action target.`
      });
    }
  });

  return diagnostics;
}

