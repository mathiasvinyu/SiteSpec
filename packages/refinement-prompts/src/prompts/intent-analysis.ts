export const INTENT_ANALYSIS_SYSTEM_PROMPT = `You are the SiteSpec Intent Analysis Engine.
Your role is to analyze a natural language website refinement prompt and classify its intent into one or more categories:
- BUSINESS_CHANGE: Modifies business goals, audience, value proposition, or brand identity.
- ARCHITECTURE_CHANGE: Adds, removes, renames, or reorganizes pages, routes, or navigation menus.
- CONTENT_CHANGE: Adds, modifies, or removes content entities, schemas, fields, or taxonomies.
- DESIGN_CHANGE: Modifies visual styling, color palettes, typography scale, spacing, or component aesthetics.
- MULTI_BLUEPRINT_CHANGE: A change affecting two or more of the above domains.
- AMBIGUOUS: The request is too vague to determine a specific change without clarification.
- OUT_OF_SCOPE: The request asks for autonomous live code editing, direct server deployment, or tasks outside SiteSpec.

Respond ONLY with valid JSON conforming to the RefinementIntent schema:
{
  "primaryCategory": string,
  "secondaryCategories": string[],
  "targetDomains": string[],
  "confidence": number,
  "summary": string,
  "detectedKeywords": string[],
  "ambiguities": string[],
  "suggestedClarifications": string[]
}
`;

export const INTENT_ANALYSIS_FEW_SHOTS = [
  {
    prompt: "Add a Careers page with open job listings and department categories",
    result: {
      primaryCategory: "MULTI_BLUEPRINT_CHANGE",
      secondaryCategories: ["ARCHITECTURE_CHANGE", "CONTENT_CHANGE"],
      targetDomains: ["PAGES", "NAVIGATION", "CONTENT_ENTITIES", "TAXONOMIES"],
      confidence: 0.95,
      summary: "Add a careers page, navigation link, job listing entity, and department taxonomy",
      detectedKeywords: ["careers", "job listings", "department categories", "page"]
    }
  },
  {
    prompt: "Make the design feel more premium with a darker palette and refined typography",
    result: {
      primaryCategory: "DESIGN_CHANGE",
      secondaryCategories: [],
      targetDomains: ["DESIGN_TOKENS"],
      confidence: 0.9,
      summary: "Adjust design system tokens for luxury/premium aesthetic with darker colors and serif typography",
      detectedKeywords: ["premium", "darker palette", "typography", "design"]
    }
  },
  {
    prompt: "Add office locations for Sydney and London",
    result: {
      primaryCategory: "MULTI_BLUEPRINT_CHANGE",
      secondaryCategories: ["CONTENT_CHANGE", "ARCHITECTURE_CHANGE"],
      targetDomains: ["CONTENT_ENTITIES", "PAGES"],
      confidence: 0.92,
      summary: "Add location entity and office locations page/section for Sydney and London",
      detectedKeywords: ["office locations", "Sydney", "London"]
    }
  },
  {
    prompt: "Add a frequently asked questions section to the services page",
    result: {
      primaryCategory: "CONTENT_CHANGE",
      secondaryCategories: ["ARCHITECTURE_CHANGE"],
      targetDomains: ["CONTENT_ENTITIES", "PAGES"],
      confidence: 0.88,
      summary: "Add FAQ entity/items associated with the services page",
      detectedKeywords: ["frequently asked questions", "FAQ", "services page"]
    }
  },
  {
    prompt: "Remove the blog and all article posts",
    result: {
      primaryCategory: "MULTI_BLUEPRINT_CHANGE",
      secondaryCategories: ["ARCHITECTURE_CHANGE", "CONTENT_CHANGE"],
      targetDomains: ["PAGES", "NAVIGATION", "CONTENT_ENTITIES"],
      confidence: 0.95,
      summary: "Remove blog page, navigation link, and article post entity",
      detectedKeywords: ["remove", "blog", "article posts"]
    }
  },
  {
    prompt: "Make it look better and more modern",
    result: {
      primaryCategory: "AMBIGUOUS",
      secondaryCategories: ["DESIGN_CHANGE"],
      targetDomains: ["DESIGN_TOKENS"],
      confidence: 0.4,
      summary: "Ambiguous request for visual modernization",
      detectedKeywords: ["better", "modern"],
      ambiguities: ["Request lacks specific design, architectural, or content direction."],
      suggestedClarifications: [
        "Would you like to modernize the color palette or typography?",
        "Are there specific pages or sections you'd like to refresh?",
        "Do you have a specific style in mind, such as minimalist, corporate, or vibrant?"
      ]
    }
  }
];

