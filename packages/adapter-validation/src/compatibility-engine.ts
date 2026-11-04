import type { SiteSpecV1 } from '@sitespec/core';
import type {
  FrontendAdapter,
  CMSAdapter,
  DeploymentAdapter,
  DiagnosticItem
} from '@sitespec/adapter-framework';
import type { AdapterRegistry } from '@sitespec/adapter-registry';

export interface CompatibilityInspectionTargets {
  frontendId?: string;
  cmsId?: string;
  deploymentId?: string;
}

export interface CompatibilityReport {
  isCompatible: boolean;
  summary: {
    frontendTarget?: string;
    cmsTarget?: string;
    deploymentProvider?: string;
  };
  supportedFeatures: string[];
  unsupportedFeatures: string[];
  warnings: DiagnosticItem[];
  errors: DiagnosticItem[];
}

export class CompatibilityEngine {
  constructor(private registry: AdapterRegistry) {}

  public async inspect(
    spec: SiteSpecV1,
    targets: CompatibilityInspectionTargets
  ): Promise<CompatibilityReport> {
    const report: CompatibilityReport = {
      isCompatible: true,
      summary: {
        frontendTarget: targets.frontendId,
        cmsTarget: targets.cmsId,
        deploymentProvider: targets.deploymentId
      },
      supportedFeatures: [],
      unsupportedFeatures: [],
      warnings: [],
      errors: []
    };

    let frontend: FrontendAdapter | undefined;
    let cms: CMSAdapter | undefined;
    let deployment: DeploymentAdapter | undefined;

    if (targets.frontendId) {
      frontend = this.registry.getFrontend(targets.frontendId);
      if (!frontend) {
        report.errors.push({
          severity: 'error',
          code: 'ERR_FRONTEND_NOT_FOUND',
          message: `Frontend adapter '${targets.frontendId}' not registered in registry.`
        });
      }
    }

    if (targets.cmsId) {
      cms = this.registry.getCMS(targets.cmsId);
      if (!cms) {
        report.errors.push({
          severity: 'error',
          code: 'ERR_CMS_NOT_FOUND',
          message: `CMS adapter '${targets.cmsId}' not registered in registry.`
        });
      }
    }

    if (targets.deploymentId) {
      deployment = this.registry.getDeployment(targets.deploymentId);
      if (!deployment) {
        report.errors.push({
          severity: 'error',
          code: 'ERR_DEPLOYMENT_NOT_FOUND',
          message: `Deployment adapter '${targets.deploymentId}' not registered in registry.`
        });
      }
    }

    // Evaluate Frontend Capabilities
    if (frontend) {
      if (spec.site.designSystem?.tokens) {
        if (frontend.capabilities.designTokenMapping) {
          report.supportedFeatures.push('design-tokens');
        } else {
          report.warnings.push({
            severity: 'warning',
            code: 'WARN_NO_TOKEN_MAPPING',
            message: `Frontend adapter '${frontend.id}' does not map design tokens.`
          });
        }
      }
      report.supportedFeatures.push('static-generation');
    }

    // Evaluate CMS Capabilities
    if (cms) {
      const entities = spec.site.entities || [];
      const hasTaxonomies = entities.some((e: any) => e.kind === 'taxonomy' || e.type === 'taxonomy');
      if (hasTaxonomies) {
        if (cms.capabilities.taxonomies) {
          report.supportedFeatures.push('taxonomies');
        } else {
          report.unsupportedFeatures.push('taxonomies');
          report.warnings.push({
            severity: 'warning',
            code: 'WARN_NO_TAXONOMIES',
            message: `CMS adapter '${cms.id}' does not natively support taxonomies.`
          });
        }
      }
    }

    // Evaluate Deployment Capabilities
    if (deployment) {
      if (frontend?.capabilities.ssr && !deployment.capabilities.serverlessFunctions && !deployment.capabilities.edgeFunctions) {
        report.errors.push({
          severity: 'error',
          code: 'ERR_DEPLOYMENT_SSR_UNSUPPORTED',
          message: `Frontend requires SSR, but deployment provider '${deployment.id}' only supports static hosting.`
        });
      }
    }

    report.isCompatible = report.errors.length === 0;
    return report;
  }
}

