import { z } from 'zod';
export const EnvironmentConfigSchema = z.object({
    name: z.enum(['development', 'staging', 'production']),
    publicUrl: z.string().url().optional(),
    cmsApiUrl: z.string().url().optional(),
    graphqlEndpoint: z.string().url().optional(),
    deploymentTarget: z.object({
        provider: z.string().min(1),
        projectId: z.string().min(1),
        accountId: z.string().optional(),
        branch: z.string().optional(),
    }),
    secrets: z.record(z.string()).optional(),
});
//# sourceMappingURL=types.js.map