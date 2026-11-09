/**
 * Interactive Web Application Contract Interfaces
 * Defines canonical interfaces for forms, search filters, and client portal blueprints.
 */

export type FormLayoutType = 'single-step' | 'multi-step-wizard' | 'modal-flow';

export interface FieldValidationRule {
  min?: number;
  max?: number;
  pattern?: string;
  errorMessage?: string;
}

export interface FormOptionItem {
  value: string;
  label: string;
}

export interface FormFieldSpec {
  id: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'number' | 'select' | 'radio' | 'checkbox' | 'textarea' | 'slider' | 'date';
  placeholder?: string;
  helpText?: string;
  required: boolean;
  validation?: FieldValidationRule;
  options?: FormOptionItem[];
  dependsOn?: {
    fieldId: string;
    equals: string | number | boolean;
  };
}

export interface WizardStep {
  id: string;
  title: string;
  description?: string;
  fields: FormFieldSpec[];
}

export interface FormSubmissionConfig {
  target: 'api-route' | 'webhook' | 'email';
  endpoint: string;
  successMessage: string;
  redirectUrl?: string;
}

export interface InteractiveFormSpec {
  id: string;
  title: string;
  description?: string;
  layout: FormLayoutType;
  steps: WizardStep[];
  submission: FormSubmissionConfig;
  draftPersistence?: boolean;
}

export interface FacetConfig {
  key: string;
  label: string;
  type: 'checkbox-list' | 'select-dropdown' | 'pill-toggle';
  allowMultiple: boolean;
}

export interface SearchFilterSpec {
  id: string;
  targetCollection: string;
  searchableFields: string[];
  facets: FacetConfig[];
  sortOptions?: { key: string; label: string; direction: 'asc' | 'desc' }[];
  emptyState: {
    title: string;
    message: string;
    resetLabel: string;
  };
}

export interface AuthGuardConfig {
  required: boolean;
  loginPath: string;
  unauthorizedRedirect: string;
}

export interface PortalNavItem {
  id: string;
  label: string;
  route: string;
  icon?: string;
}

export interface PortalWidgetSpec {
  id: string;
  type: 'metric-card' | 'data-table' | 'document-list' | 'activity-feed' | 'action-banner';
  title: string;
  config: Record<string, any>;
}

export interface PortalViewSpec {
  route: string;
  title: string;
  widgets: PortalWidgetSpec[];
}

export interface PortalBlueprintSpec {
  id: string;
  baseRoute: string;
  authGuard: AuthGuardConfig;
  navigation: PortalNavItem[];
  views: PortalViewSpec[];
}

