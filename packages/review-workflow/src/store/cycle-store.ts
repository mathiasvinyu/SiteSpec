import * as fs from 'fs';
import * as path from 'path';
import { ReviewCycle, ReviewCycleSchema } from '@sitespec/governance-model';

export class CycleStore {
  private baseDir: string;

  constructor(customBaseDir?: string) {
    this.baseDir = customBaseDir || path.resolve(process.cwd(), '.sitespec', 'governance', 'cycles');
    if (!fs.existsSync(this.baseDir)) {
      fs.mkdirSync(this.baseDir, { recursive: true });
    }
  }

  private getFilePath(cycleId: string): string {
    return path.join(this.baseDir, `${cycleId}.json`);
  }

  async save(cycle: ReviewCycle): Promise<void> {
    const validated = ReviewCycleSchema.parse(cycle);
    const filePath = this.getFilePath(validated.id);
    await fs.promises.writeFile(filePath, JSON.stringify(validated, null, 2), 'utf-8');
  }

  async getById(cycleId: string): Promise<ReviewCycle | null> {
    const filePath = this.getFilePath(cycleId);
    if (!fs.existsSync(filePath)) {
      return null;
    }
    const raw = await fs.promises.readFile(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return ReviewCycleSchema.parse(parsed);
  }

  async list(): Promise<ReviewCycle[]> {
    if (!fs.existsSync(this.baseDir)) {
      return [];
    }
    const files = await fs.promises.readdir(this.baseDir);
    const cycles: ReviewCycle[] = [];

    for (const file of files) {
      if (file.endsWith('.json')) {
        const raw = await fs.promises.readFile(path.join(this.baseDir, file), 'utf-8');
        try {
          const parsed = JSON.parse(raw);
          cycles.push(ReviewCycleSchema.parse(parsed));
        } catch {
          // Ignore invalid cycle files
        }
      }
    }
    return cycles;
  }
}

