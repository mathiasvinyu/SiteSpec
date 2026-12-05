export interface ReleaseNotesInput {
  version: string;
  summary: string;
  added?: string[];
  changed?: string[];
  fixes?: string[];
}

export function formatReleaseNotes(input: ReleaseNotesInput): string {
  let md = `## Release ${input.version}\n\n${input.summary}\n\n`;
  if (input.added && input.added.length > 0) {
    md += `### Added\n` + input.added.map((item) => `- ${item}`).join("\n") + "\n\n";
  }
  if (input.changed && input.changed.length > 0) {
    md += `### Changed\n` + input.changed.map((item) => `- ${item}`).join("\n") + "\n\n";
  }
  if (input.fixes && input.fixes.length > 0) {
    md += `### Fixed\n` + input.fixes.map((item) => `- ${item}`).join("\n") + "\n\n";
  }
  return md.trim();
}

