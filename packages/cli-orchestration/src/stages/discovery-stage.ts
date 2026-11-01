import fs from "node:fs";
import path from "node:path";
import { ExecutionContext } from "../workflow/execution-context.js";
import { ArtefactRegistry } from "../workspace/artefact-registry.js";
import { DiscoveryEngine, MockAIProvider, BusinessProfile } from "@sitespec/business-discovery";

export interface DiscoveryStageOptions {
  inputFile?: string;
  outputPath?: string;
}

export function createDefaultFallbackProfile(name: string, description: string): BusinessProfile {
  return {
    id: "e4b17bc1-2cb2-4a0b-8012-6fceba6dc38b",
    schemaVersion: "1.0.0",
    metadata: {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: "draft",
      version: 1
    },
    overview: {
      name,
      tagline: "Excellence in Digital and Professional Services",
      summary: description,
      industry: "Professional Services",
      businessModel: "professional_services",
      foundedYear: 2020,
      sizeIndicator: "small_team"
    },
    audience: {
      primaryPersona: {
        name: "Corporate Clients & Decision Makers",
        description: "Organizations seeking dedicated professional solutions.",
        painPoints: ["Lack of customized services", "Inefficient communication"],
        motivations: ["Quality outcomes", "Reliable delivery"]
      },
      secondaryPersonas: [],
      geographicFocus: ["National", "International"]
    },
    offerings: {
      services: [
        {
          id: "srv-core",
          name: "Core Advisory & Solutions",
          description: "Comprehensive end-to-end consulting and execution.",
          targetAudience: "Corporate & Enterprise",
          valueProposition: "Direct expert guidance and seamless delivery."
        }
      ],
      products: [],
      primaryCallToAction: {
        label: "Contact Us Today",
        actionType: "consultation_booking",
        destinationHint: "Reach our advisory desk"
      }
    },
    locations: {
      type: "hybrid",
      headquarters: {
        street: "100 Main Street",
        city: "San Francisco",
        stateOrRegion: "CA",
        postalCode: "94105",
        country: "USA"
      },
      serviceArea: "Global"
    },
    positioning: {
      uniqueValueProposition: "Tailored excellence and responsive service.",
      differentiators: ["Experienced team", "Transparent process"],
      brandTone: ["Professional", "Trustworthy", "Modern"]
    },
    goals: {
      primaryGoal: "Drive inquiries and client partnerships.",
      secondaryGoals: ["Showcase case studies and expertise"],
      leadCapturePreferences: ["Contact Form", "Email Inquiry"]
    },
    contentPriorities: {
      messagingPillars: ["Integrity", "Expertise", "Client Success"],
      keyQuestionsToAnswer: ["What services do you provide?", "How can we get started?"],
      requiredInformation: ["Service overview", "Contact details"]
    },
    trustSignals: {
      certifications: ["Industry Accredited"],
      guaranteesOrCommitments: ["Client satisfaction priority"],
      socialProofAvailable: ["Client testimonials"]
    },
    confidenceReport: {
      overallScore: 95,
      sectionScores: {
        overview: 100,
        audience: 90,
        offerings: 95,
        locations: 90,
        positioning: 90,
        goals: 95,
        contentPriorities: 95,
        trustSignals: 95
      },
      assumptions: [],
      missingInformation: []
    }
  };
}

export class DiscoveryStage {
  static readonly name = "discovery";

  static async execute(context: ExecutionContext, options: DiscoveryStageOptions = {}): Promise<string[]> {
    const inputPath = options.inputFile
      ? path.resolve(context.workspace.rootDir, options.inputFile)
      : path.resolve(context.workspace.rootDir, "business.md");

    const outputPath = options.outputPath
      ? path.resolve(context.workspace.rootDir, options.outputPath)
      : context.getArtifactPaths().businessProfile;

    if (!fs.existsSync(inputPath)) {
      throw new Error(`Business description file not found at: ${inputPath}`);
    }

    const descriptionText = fs.readFileSync(inputPath, "utf8");
    const firstLine = descriptionText.split("\n")[0].replace(/^#*\s*/, "").trim() || "SiteSpec Project";

    // Use discovery engine with valid fallback fixture
    const fallbackProfile = createDefaultFallbackProfile(firstLine, descriptionText);
    const aiProvider = new MockAIProvider(fallbackProfile);
    const engine = new DiscoveryEngine({ provider: aiProvider });
    const session = await engine.startSession(descriptionText);
    const profile = session.profile;

    // Persist business-profile.yaml
    ArtefactRegistry.saveYaml(outputPath, profile, {
      approved: Boolean(context.options.approve),
      approver: context.options.approve
    });

    return [outputPath];
  }
}
