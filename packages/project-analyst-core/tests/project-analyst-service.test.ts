import { describe, it, expect } from 'vitest';
import { ProjectAnalystService } from '../src/services/project-analyst-service.js';
import path from 'node:path';

describe('ProjectAnalystService', () => {
  it('detects intent correctly', () => {
    const service = new ProjectAnalystService();
    expect(service.detectIntent('Why is this project structured this way?')).toBe('ARCHITECTURE_RATIONALE');
    expect(service.detectIntent('What changed recently?')).toBe('RECENT_CHANGES');
    expect(service.detectIntent('Which business objectives remain unsupported?')).toBe('OBJECTIVE_COVERAGE');
    expect(service.detectIntent('Which approvals are blocked?')).toBe('BLOCKED_APPROVALS');
    expect(service.detectIntent('What entities are unused?')).toBe('UNUSED_ENTITIES');
    expect(service.detectIntent('What areas are high risk?')).toBe('RISK_ASSESSMENT');
  });

  it('answers architecture rationale query with citations', async () => {
    const service = new ProjectAnalystService();
    const projectRoot = path.resolve(__dirname, '../../../');
    const response = await service.ask({
      id: 'q_test_1',
      question: 'Why is this project structured this way?',
      submittedAt: new Date().toISOString()
    }, projectRoot);

    expect(response.intent).toBe('ARCHITECTURE_RATIONALE');
    expect(response.detailedAnswer).toContain('SiteSpec');
    expect(response.citations.length).toBeGreaterThan(0);
    expect(response.suggestedFollowUps.length).toBeGreaterThan(0);
  });
});

