import { RealtimeEventBus } from '@sitespec/realtime-events';
import { ProjectAnalystService } from '@sitespec/project-analyst-core';

export interface AnalystSessionQuery {
  sessionId: string;
  userId: string;
  userName: string;
  question: string;
  targetKey?: string;
}

export interface AnalystSessionResponse {
  sessionId: string;
  question: string;
  answer: string;
  citations: string[];
  timestamp: string;
}

export class AnalystSessionBridge {
  private analystService: ProjectAnalystService;
  private bus: RealtimeEventBus;

  constructor(analystService?: ProjectAnalystService, bus?: RealtimeEventBus) {
    this.analystService = analystService || new ProjectAnalystService();
    this.bus = bus || RealtimeEventBus.getInstance();
  }

  public async askInSession(query: AnalystSessionQuery): Promise<AnalystSessionResponse> {
    const rawResult = await this.analystService.ask(
      {
        question: query.question,
        targetKey: query.targetKey
      },
      process.cwd()
    );

    const citations = rawResult.citations
      ? rawResult.citations.map((c: any) => `${c.source}:${c.reference}`)
      : ['SiteSpec Canonical Architecture'];

    const response: AnalystSessionResponse = {
      sessionId: query.sessionId,
      question: query.question,
      answer: rawResult.answer || 'No analysis available.',
      citations,
      timestamp: new Date().toISOString()
    };

    await this.bus.publish({
      sessionId: query.sessionId,
      type: 'analyst_query_broadcast',
      actorId: query.userId,
      actorName: query.userName,
      payload: { ...response }
    });

    return response;
  }
}
