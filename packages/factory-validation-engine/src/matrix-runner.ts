import { ArchetypeRegistry } from './archetypes/registry.js';
import { LifecycleRunner, GeneratedSiteSpecOutput } from './lifecycle-runner.js';
import { SmokeRunner, SmokeTestResult } from './smoke-runner.js';
import { ValidationProject } from './types.js';

export interface MatrixExecutionItem {
  project: ValidationProject;
  stagesExecuted: string[];
  output: GeneratedSiteSpecOutput;
  smokeResult: SmokeTestResult;
}

export class MatrixRunner {
  public static runAllProjects(): MatrixExecutionItem[] {
    const archetypes = ArchetypeRegistry.getAllArchetypes();
    const results: MatrixExecutionItem[] = [];

    for (const archetype of archetypes) {
      const lifecycleResult = LifecycleRunner.runCompleteLifecycle(archetype);
      const smokeResult = SmokeRunner.verifyBuildAndSmoke(archetype);

      results.push({
        project: lifecycleResult.project,
        stagesExecuted: lifecycleResult.stagesExecuted,
        output: lifecycleResult.output,
        smokeResult
      });
    }

    return results;
  }
}
