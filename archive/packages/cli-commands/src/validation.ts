import { Command } from 'commander';
import { ArchetypeRegistry } from '../../factory-validation-engine/src/archetypes/registry';
import { LifecycleRunner } from '../../factory-validation-engine/src/lifecycle-runner';
import { SmokeRunner } from '../../factory-validation-engine/src/smoke-runner';
import { ScorecardAggregator } from '../../factory-validation-engine/src/scorers/scorecard-aggregator';
import { RefinementRunner } from '../../factory-validation-engine/src/refinements/refinement-runner';
import { DashboardAggregator } from '../../factory-validation-engine/src/dashboard/aggregator';
import { DashboardReporter } from '../../factory-validation-engine/src/dashboard/reporter';
import { RefinementMutationType } from '../../factory-validation-engine/src/types';

export function registerValidationCommands(program: Command) {
  const validateCmd = program.command('validate').description('Factory validation engine and quality program commands');

  validateCmd
    .command('project')
    .description('Run full lifecycle and scoring for a specific project archetype')
    .requiredOption('--id <id>', 'Archetype identifier (e.g. acc-firm-ledger)')
    .option('--refine <mutation>', 'Apply refinement mutation scenario (add-careers, add-location, improve-lead-gen, add-resource-library)')
    .action(async (options) => {
      const archetype = ArchetypeRegistry.getArchetype(options.id);
      if (!archetype) {
        console.error(`Error: Unknown archetype "${options.id}".`);
        process.exit(1);
      }

      console.log(`Executing validation lifecycle for ${archetype.name} (${archetype.industry})...`);
      const lifecycle = LifecycleRunner.runCompleteLifecycle(archetype);
      const smoke = SmokeRunner.verifyBuildAndSmoke(archetype);

      let refinementResult;
      if (options.refine) {
        refinementResult = RefinementRunner.runScenario(archetype, options.refine as RefinementMutationType);
      }

      const scorecard = ScorecardAggregator.calculate(archetype, smoke, refinementResult);

      console.log('\n--- Project Validation Scorecard ---');
      console.log(`Project:          ${archetype.name} [${archetype.id}]`);
      console.log(`Sector:           ${archetype.sector}`);
      console.log(`Overall Score:    ${scorecard.overallScore}/100 (${scorecard.passed ? 'PASS' : 'FAIL'})`);
      console.log(`  - Planning:     ${scorecard.planningQuality.score}/100`);
      console.log(`  - SiteSpec:     ${scorecard.siteSpecQuality.score}/100`);
      console.log(`  - Generated:    ${scorecard.generatedSiteQuality.score}/100`);
      console.log(`  - Accelerator:  ${scorecard.acceleratorQuality.score}/100`);
      console.log(`  - Refinement:   ${scorecard.aiRefinementQuality.score}/100`);
    });

  validateCmd
    .command('matrix')
    .description('Execute full 10-project validation matrix and generate scorecard')
    .action(async () => {
      console.log('Running 10-project factory validation matrix...');
      const archetypes = ArchetypeRegistry.getAllArchetypes();
      const scorecards = archetypes.map(a => {
        LifecycleRunner.runCompleteLifecycle(a);
        const smoke = SmokeRunner.verifyBuildAndSmoke(a);
        return ScorecardAggregator.calculate(a, smoke);
      });

      const summary = DashboardAggregator.aggregate(scorecards);
      console.log(DashboardReporter.formatCliReport(summary));
    });

  validateCmd
    .command('dashboard')
    .description('Display Project Validation Dashboard v1 and export summary report')
    .option('--out <filePath>', 'Path to save JSON summary file')
    .action(async (options) => {
      const archetypes = ArchetypeRegistry.getAllArchetypes();
      const scorecards = archetypes.map(a => {
        const smoke = SmokeRunner.verifyBuildAndSmoke(a);
        return ScorecardAggregator.calculate(a, smoke);
      });

      const summary = DashboardAggregator.aggregate(scorecards);
      console.log(DashboardReporter.formatCliReport(summary));

      if (options.out) {
        DashboardReporter.exportSummaryJson(summary, options.out);
        console.log(`\nSummary exported to ${options.out}`);
      }
    });
}

