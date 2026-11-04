import { Accelerator, AcceleratorScope } from './accelerator.contract';

export interface SearchCriteria {
  query?: string;
  industry?: string[];
  scope?: AcceleratorScope[];
  tags?: string[];
  limit?: number;
}

export interface ValidationDiagnostic {
  path: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface ValidationResult {
  valid: boolean;
  diagnostics: ValidationDiagnostic[];
}

export interface AcceleratorRegistry {
  register(accelerator: Accelerator): Promise<ValidationResult>;
  resolve(id: string, version?: string): Promise<Accelerator>;
  search(criteria: SearchCriteria): Promise<Accelerator[]>;
  list(scope?: AcceleratorScope): Promise<Accelerator[]>;
  has(id: string, version?: string): Promise<boolean>;
  delete(id: string, version?: string): Promise<boolean>;
}

