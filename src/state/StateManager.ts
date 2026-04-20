import type { RalphLoopState, Plan, ReviewResult } from '../types';
import type { Persistence } from './Persistence';
import type { Logger } from '../utils/logger';

export interface StateManagerOptions {
  maxIterations: number;
  autoSave: boolean;
}

export class StateManager {
  private currentState: RalphLoopState | null = null;
  private options: StateManagerOptions;

  constructor(
    private persistence: Persistence,
    private logger: Logger,
    options: Partial<StateManagerOptions> = {}
  ) {
    this.options = {
      maxIterations: 10,
      autoSave: true,
      ...options,
    };
  }

  async initializeNewLoop(goal: string, maxIterations?: number): Promise<RalphLoopState> {
    const loopId = this.generateLoopId();
    const now = new Date();

    const state: RalphLoopState = {
      loopId,
      status: 'planning',
      currentIteration: 0,
      maxIterations: maxIterations || this.options.maxIterations,
      goal,
      reviews: [],
      startedAt: now,
      lastUpdatedAt: now,
    };

    this.currentState = state;

    if (this.options.autoSave) {
      await this.save();
    }

    this.logger.info(`Initialized new Ralph Loop: ${loopId}`, { goal });
    return state;
  }

  async load(loopId: string): Promise<RalphLoopState | null> {
    const state = await this.persistence.loadState(loopId);
    if (state) {
      this.currentState = state;
      this.logger.info(`Loaded Ralph Loop state: ${loopId}`);
    }
    return state;
  }

  async save(): Promise<void> {
    if (!this.currentState) {
      this.logger.warn('No current state to save');
      return;
    }

    this.currentState.lastUpdatedAt = new Date();
    await this.persistence.saveState(this.currentState);
    this.logger.debug(`Saved state: ${this.currentState.loopId}`);
  }

  getCurrentState(): RalphLoopState | null {
    return this.currentState;
  }

  async updateStatus(status: RalphLoopState['status']): Promise<void> {
    if (!this.currentState) {
      throw new Error('No active state');
    }

    this.currentState.status = status;
    this.currentState.lastUpdatedAt = new Date();

    if (this.options.autoSave) {
      await this.save();
    }

    this.logger.info(`Status updated: ${status}`);
  }

  async setPlan(plan: Plan): Promise<void> {
    if (!this.currentState) {
      throw new Error('No active state');
    }

    this.currentState.plan = plan;
    this.currentState.lastUpdatedAt = new Date();

    await this.persistence.savePlan(plan);

    if (this.options.autoSave) {
      await this.save();
    }

    this.logger.info(`Plan set: ${plan.id}`);
  }

  async addReview(review: ReviewResult): Promise<void> {
    if (!this.currentState) {
      throw new Error('No active state');
    }

    this.currentState.reviews.push(review);
    this.currentState.currentIteration++;
    this.currentState.lastUpdatedAt = new Date();

    await this.persistence.saveReview(review);

    if (this.options.autoSave) {
      await this.save();
    }

    this.logger.info(`Review added: ${review.id} (${review.status})`);
  }

  async markCompleted(): Promise<void> {
    if (!this.currentState) {
      throw new Error('No active state');
    }

    this.currentState.status = 'completed';
    this.currentState.completedAt = new Date();
    this.currentState.lastUpdatedAt = new Date();

    if (this.options.autoSave) {
      await this.save();
    }

    this.logger.info(`Ralph Loop completed: ${this.currentState.loopId}`);
  }

  async markFailed(reason: string): Promise<void> {
    if (!this.currentState) {
      throw new Error('No active state');
    }

    this.currentState.status = 'failed';
    this.currentState.lastUpdatedAt = new Date();

    if (this.options.autoSave) {
      await this.save();
    }

    this.logger.error(`Ralph Loop failed: ${this.currentState.loopId}`, {
      reason,
    });
  }

  hasReachedMaxIterations(): boolean {
    if (!this.currentState) {
      return false;
    }
    return this.currentState.currentIteration >= this.currentState.maxIterations;
  }

  getLatestReview(): ReviewResult | null {
    if (!this.currentState || this.currentState.reviews.length === 0) {
      return null;
    }
    return this.currentState.reviews[this.currentState.reviews.length - 1];
  }

  isExecutionReady(): boolean {
    const latestReview = this.getLatestReview();
    return latestReview?.status === 'execution-ready' ?? false;
  }

  private generateLoopId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `ralph-${timestamp}-${random}`;
  }
}
