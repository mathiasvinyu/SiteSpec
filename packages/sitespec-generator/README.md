# @sitespec/sitespec-generator

SiteSpec Generator Service & CLI tool for synthesizing canonical specifications from approved planning blueprints.

## CLI Usage

```bash
# Ingest blueprints and generate candidate SiteSpec
sitespec-gen generate --input-dir ./blueprints/corporate-services --out-dir ./output

# Review and approve candidate SiteSpec with locked SHA-256 hash
sitespec-gen approve ./output/sitespec.json --approver "Jane Doe <jane@example.com>"
```

## Programmatic Service

```typescript
import { GeneratorService, ApprovalService } from '@sitespec/sitespec-generator';

const generator = new GeneratorService();
const result = await generator.generateFromDirectory('./blueprints/corporate-services');
await generator.writeArtifacts('./output', result);

const approval = new ApprovalService();
await approval.approveSpecification('./output/sitespec.json', 'Chief Architect');
```

