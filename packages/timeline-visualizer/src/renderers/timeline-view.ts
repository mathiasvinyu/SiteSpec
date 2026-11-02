import { TimelineMilestone, DecisionProvenance, MilestoneComparison } from '@sitespec/timeline-engine';

export function renderTimelineViewer(context: any): string {
  const milestones: TimelineMilestone[] = context?.timeline || [];

  return `
    <div class="timeline-explorer" style="padding: 24px; font-family: system-ui, sans-serif; color: #1e293b;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; border-bottom: 1px solid #e2e8f0; padding-bottom: 16px;">
        <div>
          <h2 style="margin: 0; font-size: 24px; font-weight: 700;">Project Specification Timeline</h2>
          <p style="margin: 4px 0 0 0; color: #64748b; font-size: 14px;">Chronological decision memory and point-in-time evolution</p>
        </div>
        <div style="display: flex; gap: 8px;">
          <span style="background: #f1f5f9; padding: 6px 12px; border-radius: 6px; font-size: 13px; font-weight: 600;">
            ${milestones.length} Milestones
          </span>
        </div>
      </div>

      <div class="timeline-track" style="position: relative; margin-left: 20px; border-left: 2px solid #cbd5e1; padding-left: 24px;">
        ${milestones.map((m, idx) => `
          <div class="milestone-card" id="${m.id}" style="position: relative; margin-bottom: 24px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
            <div style="position: absolute; left: -31px; top: 16px; width: 12px; height: 12px; border-radius: 50%; background: ${
              m.category === 'Approval' ? '#10b981' : m.category === 'Proposal' ? '#8b5cf6' : m.category === 'Revision Required' ? '#f59e0b' : '#3b82f6'
            }; border: 2px solid #ffffff;"></div>
            
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
              <span style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: #64748b; letter-spacing: 0.05em;">
                ${m.category} • ${m.targetType}
              </span>
              <span style="font-size: 12px; color: #94a3b8;">${new Date(m.timestamp).toLocaleString()}</span>
            </div>

            <h3 style="margin: 0 0 6px 0; font-size: 16px; font-weight: 600;">${m.title}</h3>
            <p style="margin: 0 0 12px 0; color: #475569; font-size: 14px; line-height: 1.5;">${m.summary}</p>

            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 13px; color: #64748b; border-top: 1px solid #f1f5f9; padding-top: 10px;">
              <span>Actor: <strong>${m.actorName}</strong> (${m.actorRole})</span>
              ${m.snapshotAvailable ? `<span style="color: #2563eb; font-weight: 600;">📸 Snapshot Available (${m.targetVersion})</span>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

