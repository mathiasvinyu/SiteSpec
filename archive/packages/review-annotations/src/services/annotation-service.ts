import { RealtimeEventBus } from '@sitespec/realtime-events';
import {
  ReviewAnnotation,
  AnnotationTargetType,
  ReviewAnnotationSchema
} from '../models/annotation.js';
import { CommentType } from '../models/comment.js';
import { ThreadService } from './thread-service.js';

export interface CreateAnnotationInput {
  sessionId: string;
  targetType: AnnotationTargetType;
  targetKey: string;
  artifactVersion?: string;
  title?: string;
  creatorId: string;
  creatorName: string;
  creatorRole?: string;
  initialComment: {
    type: CommentType;
    content: string;
  };
}

export class AnnotationService {
  private annotations: Map<string, ReviewAnnotation> = new Map();
  private threadService: ThreadService;
  private eventBus: RealtimeEventBus;

  constructor(threadService?: ThreadService, eventBus?: RealtimeEventBus) {
    this.threadService = threadService || new ThreadService();
    this.eventBus = eventBus || RealtimeEventBus.getInstance();
  }

  public async createAnnotation(input: CreateAnnotationInput): Promise<ReviewAnnotation> {
    const thread = await this.threadService.createThread({
      sessionId: input.sessionId,
      title: input.title,
      creatorId: input.creatorId,
      creatorName: input.creatorName,
      creatorRole: input.creatorRole,
      initialComment: input.initialComment
    });

    const annotationId = `ann-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const annotation: ReviewAnnotation = {
      annotationId,
      sessionId: input.sessionId,
      targetType: input.targetType,
      targetKey: input.targetKey,
      artifactVersion: input.artifactVersion,
      title: input.title,
      thread,
      createdAt: now,
      updatedAt: now
    };

    ReviewAnnotationSchema.parse(annotation);
    this.annotations.set(annotationId, annotation);

    await this.eventBus.publish({
      sessionId: input.sessionId,
      type: 'annotation_created',
      actorId: input.creatorId,
      actorName: input.creatorName,
      payload: { annotation }
    });

    return annotation;
  }

  public getAnnotation(annotationId: string): ReviewAnnotation | null {
    const ann = this.annotations.get(annotationId);
    if (!ann) return null;
    const currentThread = this.threadService.getThread(ann.thread.threadId);
    if (currentThread) {
      ann.thread = currentThread;
    }
    return ann;
  }

  public listForSession(sessionId: string): ReviewAnnotation[] {
    return Array.from(this.annotations.values())
      .filter((a) => a.sessionId === sessionId)
      .map((a) => {
        const currentThread = this.threadService.getThread(a.thread.threadId);
        if (currentThread) a.thread = currentThread;
        return a;
      });
  }

  public listForTarget(targetType: AnnotationTargetType, targetKey: string): ReviewAnnotation[] {
    return Array.from(this.annotations.values())
      .filter((a) => a.targetType === targetType && a.targetKey === targetKey)
      .map((a) => {
        const currentThread = this.threadService.getThread(a.thread.threadId);
        if (currentThread) a.thread = currentThread;
        return a;
      });
  }

  public getThreadService(): ThreadService {
    return this.threadService;
  }
}

