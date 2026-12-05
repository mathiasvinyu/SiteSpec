import { Command } from 'commander';
import { RecommendationEngine } from '@sitespec/accelerator-recommendation';
import { BUILTIN_ACCELERATORS } from '@sitespec/industry-models';

export function registerRecommendCommand(cmd: Command): void {
  cmd
    .command('recommend')
    .description('Recommend suitable accelerators based on a business profile')
    .requiredOption('-c, --company <name>', 'Company name')
    .option('-i, --industry <industry>', 'Target industry or sector')
    .option('-d, --description <description>', 'Business description or core offerings', '')
    .option('-g, --goals <goals>', 'Comma-separated goals')
    .action(async (options) => {
      const recommender = new RecommendationEngine();
      const profile = {
        companyName: options.company,
        industry: options.industry,
        description: options.description || options.company,
        primaryGoals: options.goals ? options.goals.split(',').map((g: string) => g.trim()) : []
      };

      const results = await recommender.recommend(profile, BUILTIN_ACCELERATORS);

      console.log(`\nAccelerator Recommendations for "${options.company}":\n`);
      if (results.length === 0) {
        console.log('No direct matches found. Browse with `sitespec accelerators list`.');
        return;
      }

      for (const rec of results) {
        console.log(`  ★ ${rec.acceleratorId} (Confidence: ${Math.round(rec.confidence * 100)}%)`);
        console.log(`    Reasons: ${rec.reasons.join('; ')}`);
        console.log(`    Benefits:`);
        for (const b of rec.expectedBenefits) {
          console.log(`      - ${b}`);
        }
        if (rec.suggestedModularAddons && rec.suggestedModularAddons.length > 0) {
          console.log(`    Suggested Add-ons: ${rec.suggestedModularAddons.join(', ')}`);
        }
        console.log();
      }
    });
}

