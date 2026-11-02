import { TimelineMilestone, DecisionProvenance, MilestoneComparison } from '@sitespec/timeline-engine';

export function formatMilestoneList(milestones: TimelineMilestone[]): string {
  if (milestones.length === 0) {
    return 'No milestones found on timeline.';
  }

  const lines = [
    '=== Project Specification Timeline ===',
    ''
  ];

  for (const m of milestones) {
    const time = new Date(m.timestamp).toISOString().replace('T', ' ').substring(0, 16);
    const badge = `[${m.category}]`.padEnd(18, ' ');
    lines.push(`${time}  ${badge}  ${m.id}: ${m.title} (${m.actorName})`);
  }

  return lines.join('\n');
}

export function formatMilestoneInspection(milestone: TimelineMilestone): string {
  return [
    `Milestone: ${milestone.id}`,
    `Category:  ${milestone.category}`,
    `Title:     ${milestone.title}`,
    `Timestamp: ${milestone.timestamp}`,
    `Actor:     ${milestone.actorName} (${milestone.actorRole} • ${milestone.actorType})`,
    `Target:    ${milestone.targetType} [${milestone.targetId}] Version: ${milestone.targetVersion}`,
    `Hash:      ${milestone.contentHash}`,
    `Snapshot:  ${milestone.snapshotAvailable ? `Available (Ref: ${milestone.snapshotRef})` : 'Not available'}`,
    `Summary:   ${milestone.summary}`
  ].join('\n');
}

export function formatDecisionProvenance(provenance: DecisionProvenance): string {
  const lines = [
    `=== Decision Intelligence Provenance ===`,
    `Element:          ${provenance.elementPath}`,
    `Introduced In:    ${provenance.introducedInVersion} (${provenance.introducedInMilestoneId})`,
    `Originating Prompt: ${provenance.originatingPrompt || 'N/A'}`,
    `Change Rationale:   ${provenance.changeRationale || 'N/A'}`
  ];

  if (provenance.approvedGate) {
    lines.push(
      `Approved Gate:    ${provenance.approvedGate.gateName} (Approved by ${provenance.approvedGate.approvedBy} on ${provenance.approvedGate.approvedAt})`
    );
  }

  if (provenance.relatedComments.length > 0) {
    lines.push(`\nComments & Change Requests (${provenance.relatedComments.length}):`);
    for (const c of provenance.relatedComments) {
      lines.push(`  - [${c.type}] ${c.authorName} (${c.status}): "${c.content}"`);
    }
  }

  return lines.join('\n');
}

