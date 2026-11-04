import type { BaseAdapter, FrontendAdapter, CMSAdapter, DeploymentAdapter } from '@sitespec/adapter-framework';

export interface ContractValidationResult {
  valid: boolean;
  errors: string[];
}

export class ContractValidator {
  public static validate(adapter: unknown): ContractValidationResult {
    const errors: string[] = [];

    if (!adapter || typeof adapter !== 'object') {
      return { valid: false, errors: ['Adapter must be an object'] };
    }

    const candidate = adapter as Partial<BaseAdapter>;

    if (typeof candidate.id !== 'string' || candidate.id.trim() === '') {
      errors.push('Adapter is missing a valid "id" string');
    }
    if (typeof candidate.name !== 'string' || candidate.name.trim() === '') {
      errors.push('Adapter is missing a valid "name" string');
    }
    if (typeof candidate.version !== 'string' || candidate.version.trim() === '') {
      errors.push('Adapter is missing a valid "version" string');
    }
    if (!['frontend', 'cms', 'deployment'].includes(candidate.category as string)) {
      errors.push('Adapter category must be "frontend", "cms", or "deployment"');
    }
    if (!candidate.capabilities || typeof candidate.capabilities !== 'object') {
      errors.push('Adapter is missing a "capabilities" object');
    }
    if (typeof candidate.validate !== 'function') {
      errors.push('Adapter is missing a mandatory "validate" method');
    }

    if (candidate.category === 'frontend') {
      const fe = adapter as Partial<FrontendAdapter>;
      if (typeof fe.generate !== 'function') {
        errors.push('Frontend adapter is missing a mandatory "generate" method');
      }
    } else if (candidate.category === 'cms') {
      const cms = adapter as Partial<CMSAdapter>;
      if (typeof cms.generate !== 'function') {
        errors.push('CMS adapter is missing a mandatory "generate" method');
      }
    } else if (candidate.category === 'deployment') {
      const deploy = adapter as Partial<DeploymentAdapter>;
      if (typeof deploy.package !== 'function') {
        errors.push('Deployment adapter is missing a mandatory "package" method');
      }
      if (typeof deploy.deploy !== 'function') {
        errors.push('Deployment adapter is missing a mandatory "deploy" method');
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

