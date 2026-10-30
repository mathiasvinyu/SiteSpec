import { z } from 'zod';
export type EnvironmentTier = 'development' | 'staging' | 'production';
export declare const EnvironmentConfigSchema: z.ZodObject<{
    name: z.ZodEnum<["development", "staging", "production"]>;
    publicUrl: z.ZodOptional<z.ZodString>;
    cmsApiUrl: z.ZodOptional<z.ZodString>;
    graphqlEndpoint: z.ZodOptional<z.ZodString>;
    deploymentTarget: z.ZodObject<{
        provider: z.ZodString;
        projectId: z.ZodString;
        accountId: z.ZodOptional<z.ZodString>;
        branch: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        provider: string;
        projectId: string;
        accountId?: string | undefined;
        branch?: string | undefined;
    }, {
        provider: string;
        projectId: string;
        accountId?: string | undefined;
        branch?: string | undefined;
    }>;
    secrets: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    name: "development" | "staging" | "production";
    deploymentTarget: {
        provider: string;
        projectId: string;
        accountId?: string | undefined;
        branch?: string | undefined;
    };
    publicUrl?: string | undefined;
    cmsApiUrl?: string | undefined;
    graphqlEndpoint?: string | undefined;
    secrets?: Record<string, string> | undefined;
}, {
    name: "development" | "staging" | "production";
    deploymentTarget: {
        provider: string;
        projectId: string;
        accountId?: string | undefined;
        branch?: string | undefined;
    };
    publicUrl?: string | undefined;
    cmsApiUrl?: string | undefined;
    graphqlEndpoint?: string | undefined;
    secrets?: Record<string, string> | undefined;
}>;
export type EnvironmentConfig = z.infer<typeof EnvironmentConfigSchema>;
export interface BuildPackageManifest {
    manifestVersion: '1.0.0';
    specProvenance: {
        siteId: string;
        siteTitle: string;
        specVersion: string;
        specHash: string;
        timestamp: string;
    };
    generatorVersions: {
        buildPipeline: string;
        validationEngine: string;
        wordpressAdapter: string;
        acfAdapter: string;
        wpgraphqlAdapter: string;
        astroGenerator: string;
    };
    environment: EnvironmentTier;
    buildOutputs: {
        frontendDir: string;
        cmsDir: string;
        verificationReportFile: string;
    };
    checksums: Record<string, string>;
}
export interface DeploymentInput {
    packagePath: string;
    manifest: BuildPackageManifest;
    environment: EnvironmentConfig;
    dryRun?: boolean;
}
export interface DeploymentResult {
    deploymentId: string;
    provider: string;
    url: string;
    aliasUrl?: string;
    status: 'deployed' | 'failed';
    deployedAt: string;
    providerMetadata?: Record<string, unknown>;
    errorMessage?: string;
}
export interface DeploymentAdapter {
    readonly providerId: string;
    readonly providerName: string;
    validateConfig(config: EnvironmentConfig): Promise<{
        valid: boolean;
        errors: string[];
    }>;
    deploy(input: DeploymentInput): Promise<DeploymentResult>;
}
//# sourceMappingURL=types.d.ts.map