import { WorkflowEngine } from "../workflow/workflow-engine.js";
import { ExecutionOptions } from "../workflow/execution-context.js";
import { BuildPipelineOrchestrator } from "@sitespec/build-pipeline";

export interface PipelineRunOptions extends ExecutionOptions {
  input: string;
  build?: boolean;
}

export interface PipelineRunResult {
  success: boolean;
  artifactsProduced: string[];
  durationMs: number;
  stagesCompleted: string[];
}

export async function runPipeline(
  engine: WorkflowEngine,
  options: PipelineRunOptions
): Promise<PipelineRunResult> {
  const startTime = Date.now();
  const stagesCompleted: string[] = [];
  const artifactsProduced: string[] = [];

  const stageList = [
    "discovery",
    "architecture",
    "content",
    "design",
    "synthesis",
    "validation",
    "generation"
  ];

  const startIndex = options.from ? stageList.indexOf(options.from) : 0;
  if (startIndex === -1) {
    throw new Error(`Unknown starting stage: '${options.from}'. Valid stages: ${stageList.join(", ")}`);
  }

  // 1. Discovery
  if (startIndex <= stageList.indexOf("discovery")) {
    const outs = await engine.runDiscovery({ inputFile: options.input });
    artifactsProduced.push(...outs);
    stagesCompleted.push("discovery");
  }

  // 2. Architecture
  if (startIndex <= stageList.indexOf("architecture")) {
    const outs = await engine.runArchitecture();
    artifactsProduced.push(...outs);
    stagesCompleted.push("architecture");
  }

  // 3. Content
  if (startIndex <= stageList.indexOf("content")) {
    const outs = await engine.runContent();
    artifactsProduced.push(...outs);
    stagesCompleted.push("content");
  }

  // 4. Design
  if (startIndex <= stageList.indexOf("design")) {
    const outs = await engine.runDesign();
    artifactsProduced.push(...outs);
    stagesCompleted.push("design");
  }

  // 5. Synthesis
  if (startIndex <= stageList.indexOf("synthesis")) {
    const outs = await engine.runSynthesize();
    artifactsProduced.push(...outs);
    stagesCompleted.push("synthesis");
  }

  // 6. Validation
  if (startIndex <= stageList.indexOf("validation")) {
    const outs = await engine.runValidation({ verifyHash: false });
    artifactsProduced.push(...outs);
    stagesCompleted.push("validation");
  }

  // 7. Generation
  if (startIndex <= stageList.indexOf("generation")) {
    const outs = await engine.runGeneration({
      target: options.target,
      clean: options.clean
    });
    artifactsProduced.push(...outs);
    stagesCompleted.push("generation");
  }

  // Optional 8. Build
  if (options.build) {
    const orchestrator = new BuildPipelineOrchestrator();
    const buildRes = await orchestrator.run({
      specPath: engine.context.getArtifactPaths().siteSpec,
      outputDir: engine.context.getArtifactPaths().distDir,
      environment: "staging"
    });
    if (buildRes.status !== "succeeded") {
      throw new Error(`Build pipeline failed after generation.`);
    }
    stagesCompleted.push("build");
  }

  return {
    success: true,
    artifactsProduced,
    durationMs: Date.now() - startTime,
    stagesCompleted
  };
}
