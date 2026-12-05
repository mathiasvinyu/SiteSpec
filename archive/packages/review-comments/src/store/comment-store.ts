import * as fs from 'fs';
import * as path from 'path';
import { FeedbackItem, FeedbackItemSchema } from '@sitespec/governance-model';

export class CommentStore {
  private baseDir: string;

  constructor(customBaseDir?: string) {
    this.baseDir = customBaseDir || path.resolve(process.cwd(), '.sitespec', 'governance', 'comments');
    if (!fs.existsSync(this.baseDir)) {
      fs.mkdirSync(this.baseDir, { recursive: true });
    }
  }

  private getFilePath(cycleId: string): string {
    return path.join(this.baseDir, `${cycleId}.json`);
  }

  async getComments(cycleId: string): Promise<FeedbackItem[]> {
    const filePath = this.getFilePath(cycleId);
    if (!fs.existsSync(filePath)) {
      return [];
    }
    const raw = await fs.promises.readFile(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => FeedbackItemSchema.parse(item));
  }

  async saveComment(comment: FeedbackItem): Promise<void> {
    const validated = FeedbackItemSchema.parse(comment);
    const existing = await this.getComments(validated.reviewCycleId);
    const index = existing.findIndex((c) => c.id === validated.id);

    if (index >= 0) {
      existing[index] = validated;
    } else {
      existing.push(validated);
    }

    const filePath = this.getFilePath(validated.reviewCycleId);
    await fs.promises.writeFile(filePath, JSON.stringify(existing, null, 2), 'utf-8');
  }
}

