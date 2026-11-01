import { ExecutionContext, ExecutionOptions } from "./execution-context.js";
import { StageRunner } from "./stage-runner.js";
import { DiscoveryStage, DiscoveryStageOptions } from "../stages/discovery-stage.js";
import { ArchitectureStage, ArchitectureStageOptions } from "../stages/architecture-stage.js";
import { ContentStage, ContentStageOptions } from "../stages/content-stage.js";
import { DesignStage, DesignStageOptions } from "../stages/design-stage.js";
import { SynthesisStage, SynthesisStageOptions } from "../stages/synthesis-stage.js";
import { ValidationStage, ValidationStageOptions } from "../stages/validation-stage.js";
import { GenerationStage, GenerationStageOptions } from "../stages/generation-stage.js";

export class WorkflowEngine {
  readonly context: ExecutionContext;

  constructor(options: ExecutionOptions = {}) {
    this.context = new ExecutionContext(options);
  }

  async runDiscovery(options: DiscoveryStageOptions = {}): Promise<string[]> {
    const record = await StageRunner.runStage(
      {
        name: DiscoveryStage.name,
        run: (ctx) => DiscoveryStage.execute(ctx, options)
      },
      this.context
    );
    return record.outputArtefacts;
  }

  async runArchitecture(options: ArchitectureStageOptions = {}): Promise<string[]> {
    const record = await StageRunner.runStage(
      {
        name: ArchitectureStage.name,
        run: (ctx) => ArchitectureStage.execute(ctx, options)
      },
      this.context
    );
    return record.outputArtefacts;
  }

  async runContent(options: ContentStageOptions = {}): Promise<string[]> {
    const record = await StageRunner.runStage(
      {
        name: ContentStage.name,
        run: (ctx) => ContentStage.execute(ctx, options)
      },
      this.context
    );
    return record.outputArtefacts;
  }

  async runDesign(options: DesignStageOptions = {}): Promise<string[]> {
    const record = await StageRunner.runStage(
      {
        name: DesignStage.name,
        run: (ctx) => DesignStage.execute(ctx, options)
      },
      this.context
    );
    return record.outputArtefacts;
  }

  async runSynthesize(options: SynthesisStageOptions = {}): Promise<string[]> {
    const record = await StageRunner.runStage(
      {
        name: SynthesisStage.name,
        run: (ctx) => SynthesisStage.execute(ctx, options)
      },
      this.context
    );
    return record.outputArtefacts;
  }

  async runValidation(options: ValidationStageOptions = {}): Promise<string[]> {
    const record = await StageRunner.runStage(
      {
        name: ValidationStage.name,
        run: (ctx) => ValidationStage.execute(ctx, options)
      },
      this.context
    );
    return record.outputArtefacts;
  }

  async runGeneration(options: GenerationStageOptions = {}): Promise<string[]> {
    const record = await StageRunner.runStage(
      {
        name: GenerationStage.name,
        run: (ctx) => GenerationStage.execute(ctx, options)
      },
      this.context
    );
    return record.outputArtefacts;
  }
}

