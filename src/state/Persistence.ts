import * as fs from 'fs/promises';
import * as path from 'path';
import type { RalphLoopState, Plan, ReviewResult } from '../types';
import type { Logger } from '../utils/logger';

export interface PersistenceOptions {
  stateDir: string;
  plansDir: string;
  reviewsDir: string;
}

export class Persistence {
  private options: PersistenceOptions;

  constructor(
    options: Partial<PersistenceOptions> = {},
    private logger: Logger
  ) {
    this.options = {
      stateDir: options.stateDir || '.ralph-loop-state',
      plansDir: options.plansDir || 'plans',
      reviewsDir: options.reviewsDir || 'reviews',
      ...options,
    };
  }

  async initialize(): Promise<void> {
    await this.ensureDirectories();
  }

  private async ensureDirectories(): Promise<void> {
    const dirs = [
      this.options.stateDir,
      this.options.plansDir,
      this.options.reviewsDir,
    ];

    for (const dir of dirs) {
      try {
        await fs.access(dir);
      } catch {
        this.logger.debug(`Creating directory: ${dir}`);
        await fs.mkdir(dir, { recursive: true });
      }
    }
  }

  private async writeAtomic(filePath: string, data: string): Promise<void> {
    const tempPath = `${filePath}.tmp.${Date.now()}`;
    try {
      await fs.writeFile(tempPath, data, 'utf-8');
      await fs.rename(tempPath, filePath);
    } catch (error) {
      try {
        await fs.unlink(tempPath);
      } catch {
        // Ignore cleanup error
      }
      throw error;
    }
  }

  async saveState(state: RalphLoopState): Promise<void> {
    const filePath = path.join(this.options.stateDir, `${state.loopId}.json`);
    this.logger.debug(`Saving state to: ${filePath}`);
    await this.writeAtomic(filePath, JSON.stringify(state, null, 2));
  }

  async loadState(loopId: string): Promise<RalphLoopState | null> {
    const filePath = path.join(this.options.stateDir, `${loopId}.json`);
    try {
      const data = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(data) as RalphLoopState;
    } catch (error) {
      this.logger.debug(`State not found for loopId: ${loopId}`);
      return null;
    }
  }

  async savePlan(plan: Plan): Promise<void> {
    const filePath = path.join(this.options.plansDir, `${plan.id}.json`);
    this.logger.debug(`Saving plan to: ${filePath}`);
    await this.writeAtomic(filePath, JSON.stringify(plan, null, 2));
  }

  async loadPlan(planId: string): Promise<Plan | null> {
    const filePath = path.join(this.options.plansDir, `${planId}.json`);
    try {
      const data = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(data) as Plan;
    } catch {
      return null;
    }
  }

  async saveReview(review: ReviewResult): Promise<void> {
    const filePath = path.join(this.options.reviewsDir, `${review.id}.json`);
    this.logger.debug(`Saving review to: ${filePath}`);
    await this.writeAtomic(filePath, JSON.stringify(review, null, 2));
  }

  async listAllStates(): Promise<string[]> {
    try {
      const files = await fs.readdir(this.options.stateDir);
      return files
        .filter((f) => f.endsWith('.json'))
        .map((f) => f.replace('.json', ''));
    } catch {
      return [];
    }
  }
}
