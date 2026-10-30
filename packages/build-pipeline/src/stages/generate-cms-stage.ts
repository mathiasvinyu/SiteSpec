import { compileWordPressAdapter } from '@sitespec/wordpress-adapter';
import { generateACF } from '@sitespec/acf-adapter';
import { compileWPGraphQLAdapter } from '@sitespec/wpgraphql-adapter';
import { StageFunction } from '../orchestrator/stage-runner.js';
import { StageDiagnostic } from '../types.js';

export interface GenerateCMSStageInput {
  spec: any;
}

export interface GeneratedFileEntry {
  path: string;
  content: string;
}

export interface GenerateCMSStageOutput {
  wordpressFiles: GeneratedFileEntry[];
  acfFiles: GeneratedFileEntry[];
  wpgraphqlFiles: GeneratedFileEntry[];
  totalFiles: number;
}

export const runGenerateCMSStage: StageFunction<GenerateCMSStageInput, GenerateCMSStageOutput> = async (
  input
) => {
  const diagnostics: StageDiagnostic[] = [];

  // 1. WordPress Adapter
  let wpFiles: GeneratedFileEntry[] = [];
  try {
    const wpBundle = compileWordPressAdapter(input.spec);
    wpFiles = (wpBundle.files || []).map((f: any) => ({
      path: f.path || f.relativePath,
      content: f.content,
    }));
  } catch (err: any) {
    diagnostics.push({
      level: 'error',
      code: 'WP_GENERATION_FAILED',
      message: `WordPress adapter failed: ${err.message}`,
    });
  }

  // 2. ACF Adapter
  let acfFiles: GeneratedFileEntry[] = [];
  try {
    const acfResult = await generateACF(input.spec, { format: 'both' });
    acfFiles = (acfResult.files || []).map((f: any) => ({
      path: f.path || f.filename,
      content: f.content,
    }));
  } catch (err: any) {
    diagnostics.push({
      level: 'error',
      code: 'ACF_GENERATION_FAILED',
      message: `ACF adapter failed: ${err.message}`,
    });
  }

  // 3. WPGraphQL Adapter
  let wpgraphqlFiles: GeneratedFileEntry[] = [];
  try {
    const wpgraphqlBundle = compileWPGraphQLAdapter(input.spec);
    wpgraphqlFiles = (wpgraphqlBundle.files || []).map((f: any) => ({
      path: f.path || f.relativePath,
      content: f.content,
    }));
  } catch (err: any) {
    diagnostics.push({
      level: 'error',
      code: 'WPGRAPHQL_GENERATION_FAILED',
      message: `WPGraphQL adapter failed: ${err.message}`,
    });
  }

  const totalFiles = wpFiles.length + acfFiles.length + wpgraphqlFiles.length;

  return {
    output: {
      wordpressFiles: wpFiles,
      acfFiles,
      wpgraphqlFiles,
      totalFiles,
    },
    diagnostics,
  };
};

