import fs from 'node:fs/promises';
import path from 'node:path';
import { ReviewSession, ReviewSessionSchema } from '../models/session.js';

export interface ISessionStore {
  save(session: ReviewSession): Promise<void>;
  findById(sessionId: string): Promise<ReviewSession | null>;
  list(filter?: { status?: string; targetId?: string }): Promise<ReviewSession[]>;
  delete(sessionId: string): Promise<boolean>;
}

export class FileSessionStore implements ISessionStore {
  private baseDir: string;

  constructor(baseDir = '.sitespec/sessions') {
    this.baseDir = path.resolve(process.cwd(), baseDir);
  }

  private async ensureDir(): Promise<void> {
    await fs.mkdir(this.baseDir, { recursive: true });
  }

  private getSessionPath(sessionId: string): string {
    return path.join(this.baseDir, `${sessionId}.json`);
  }

  public async save(session: ReviewSession): Promise<void> {
    await this.ensureDir();
    ReviewSessionSchema.parse(session);
    const filePath = this.getSessionPath(session.sessionId);
    await fs.writeFile(filePath, JSON.stringify(session, null, 2), 'utf-8');
  }

  public async findById(sessionId: string): Promise<ReviewSession | null> {
    await this.ensureDir();
    const filePath = this.getSessionPath(sessionId);
    try {
      const data = await fs.readFile(filePath, 'utf-8');
      const json = JSON.parse(data);
      return ReviewSessionSchema.parse(json);
    } catch (err: unknown) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }
      throw err;
    }
  }

  public async list(filter?: { status?: string; targetId?: string }): Promise<ReviewSession[]> {
    await this.ensureDir();
    const files = await fs.readdir(this.baseDir);
    const sessions: ReviewSession[] = [];

    for (const file of files) {
      if (!file.endsWith('.json')) continue;
      try {
        const data = await fs.readFile(path.join(this.baseDir, file), 'utf-8');
        const session = ReviewSessionSchema.parse(JSON.parse(data));

        if (filter?.status && session.status !== filter.status) {
          continue;
        }
        if (filter?.targetId && session.target.targetId !== filter.targetId) {
          continue;
        }

        sessions.push(session);
      } catch {
        // Skip invalid json
      }
    }

    return sessions.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  public async delete(sessionId: string): Promise<boolean> {
    await this.ensureDir();
    const filePath = this.getSessionPath(sessionId);
    try {
      await fs.unlink(filePath);
      return true;
    } catch {
      return false;
    }
  }
}

