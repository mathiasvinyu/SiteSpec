import { ExecutionContext, StageExecutionRecord } from "./execution-context.js";

export interface WorkflowStageHandler {
  name: string;
  run(context: ExecutionContext): Promise<string[]>; // Returns output artefact paths
}

export class StageRunner {
  static async runStage(handler: WorkflowStageHandler, context: ExecutionContext): Promise<StageExecutionRecord> {
    context.recordStageStart(handler.name);
    try {
      const outputArtefacts = await handler.run(context);
      context.recordStageComplete(handler.name, outputArtefacts);
      const record = context.stageRecords.get(handler.name)!;
      return record;
    } catch (err) {
      context.recordStageFailed(handler.name, err);
      const record = context.stageRecords.get(handler.name)!;
      throw err;
    }
  }
}

