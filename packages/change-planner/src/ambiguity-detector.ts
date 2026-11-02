export interface AmbiguityReport {
  isAmbiguous: boolean;
  isOutOfScope: boolean;
  reasons: string[];
  suggestions: string[];
}

export function detectAmbiguity(prompt: string, confidence: number): AmbiguityReport {
  const trimmed = prompt.trim();
  const lower = trimmed.toLowerCase();

  const isOutOfScope =
    lower.includes('deploy to aws') ||
    lower.includes('deploy directly') ||
    lower.includes('ssh into') ||
    lower.includes('write react code directly');

  if (isOutOfScope) {
    return {
      isAmbiguous: false,
      isOutOfScope: true,
      reasons: ['The request asks for autonomous live code modification or server deployment.'],
      suggestions: [
        'SiteSpec is a specification platform. Request blueprint or specification modifications instead.'
      ]
    };
  }

  const vaguePhrases = [
    'make it better',
    'improve things',
    'fix it',
    'make it modern',
    'make it look good',
    'update site'
  ];

  const isVague = vaguePhrases.some(phrase => lower === phrase) || (trimmed.length < 10 && confidence < 0.5);

  if (isVague) {
    return {
      isAmbiguous: true,
      isOutOfScope: false,
      reasons: [
        'Prompt does not specify which pages, entities, or design elements to evolve.'
      ],
      suggestions: [
        'Add a specific page (e.g., "Add Careers page and job listings")',
        'Modify visual design (e.g., "Make typography more premium and use dark theme")',
        'Update navigation (e.g., "Simplify header menu to 4 key links")'
      ]
    };
  }

  return {
    isAmbiguous: false,
    isOutOfScope: false,
    reasons: [],
    suggestions: []
  };
}

