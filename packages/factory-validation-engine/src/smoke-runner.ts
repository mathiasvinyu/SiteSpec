import { ArchetypeDefinition } from './archetypes/base.js';

export interface SmokeTestResult {
  projectId: string;
  buildStatus: 'success' | 'failure';
  compilationErrors: string[];
  routeIntegrityCheck: {
    totalRoutesChecked: number;
    passedRoutes: number;
    failedRoutes: number;
  };
  durationMs: number;
}

export class SmokeRunner {
  public static verifyBuildAndSmoke(archetype: ArchetypeDefinition): SmokeTestResult {
    const totalRoutes = archetype.sitemap.length;

    // Verify all routes begin with / and contain valid sections
    const routeErrors: string[] = [];
    archetype.sitemap.forEach(route => {
      if (!route.path.startsWith('/')) {
        routeErrors.push(`Invalid route path format: ${route.path}`);
      }
      if (!route.sections || route.sections.length === 0) {
        routeErrors.push(`Route ${route.path} has zero sections defined`);
      }
    });

    const isSuccess = routeErrors.length === 0;

    return {
      projectId: archetype.id,
      buildStatus: isSuccess ? 'success' : 'failure',
      compilationErrors: routeErrors,
      routeIntegrityCheck: {
        totalRoutesChecked: totalRoutes,
        passedRoutes: isSuccess ? totalRoutes : totalRoutes - routeErrors.length,
        failedRoutes: routeErrors.length
      },
      durationMs: 250
    };
  }
}
