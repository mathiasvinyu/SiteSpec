import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { SiteSpecAssembler, CrossValidator, stringifyCanonicalJson } from '@sitespec/sitespec-assembly';
import type { BlueprintBundle, SynthesisOptions, SynthesisResult } from '@sitespec/sitespec-assembly';
import { formatSynthesisMarkdownReport } from '../reports/markdown-report-formatter.js';
import { BundleLoaderService } from './bundle-loader.service.js';

export class GeneratorService {
  private loader: BundleLoaderService;
  private assembler: SiteSpecAssembler;

  constructor() {
    this.loader = new BundleLoaderService();
    this.assembler = new SiteSpecAssembler(new CrossValidator());
  }

  async generateFromBundle(bundle: BlueprintBundle, options?: Partial<SynthesisOptions>): Promise<SynthesisResult> {
    return this.assembler.assemble(bundle, options);
  }

  async generateFromDirectory(dirPath: string, options?: Partial<SynthesisOptions>): Promise<SynthesisResult> {
    const bundle = await this.loader.loadFromDirectory(dirPath);
    return this.generateFromBundle(bundle, options);
  }

  async writeArtifacts(outputDir: string, result: SynthesisResult): Promise<void> {
    await mkdir(outputDir, { recursive: true });

    if (result.siteSpec) {
      const specJson = stringifyCanonicalJson(result.siteSpec);
      await writeFile(join(outputDir, 'sitespec.json'), specJson, 'utf8');
    }

    const reportMd = formatSynthesisMarkdownReport(result.report, result.contentHash);
    await writeFile(join(outputDir, 'synthesis-report.md'), reportMd, 'utf8');

    const diagJson = JSON.stringify(result.diagnostics, null, 2);
    await writeFile(join(outputDir, 'diagnostics.json'), diagJson, 'utf8');
  }
}

