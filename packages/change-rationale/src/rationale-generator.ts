import { evaluateRationaleRule } from './rules.js';

export interface RationaleItem {
  id: string;
  operationId: string;
  title: string;
  reason: string;
  businessDriver?: string;
  architecturalPattern?: string;
}

export class ChangeRationaleGenerator {
  generateRationaleForOperation(operation: {
    id: string;
    target: string;
    action: string;
    payload: any;
  }, prompt?: string): RationaleItem {
    const evaluated = evaluateRationaleRule({
      target: operation.target,
      action: operation.action,
      payload: operation.payload,
      prompt
    });

    return {
      id: `rat_${operation.id}`,
      operationId: operation.id,
      title: evaluated.title,
      reason: evaluated.reason,
      businessDriver: evaluated.businessDriver,
      architecturalPattern: evaluated.architecturalPattern
    };
  }

  generateRationales(operations: {
    id: string;
    target: string;
    action: string;
    payload: any;
  }[], prompt?: string): RationaleItem[] {
    return operations.map(op => this.generateRationaleForOperation(op, prompt));
  }
}

