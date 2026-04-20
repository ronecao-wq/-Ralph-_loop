import type {
  RalphLoopState,
  RalphLoopOptions,
  Plan,
  ReviewResult,
} from '../types';
import type { StateManager } from '../state/StateManager';
import type { PlanGenerator } from '../planning/PlanGenerator';
import type { ReviewAgent } from '../review/ReviewAgent';
import type { Logger } from '../utils/logger';

export interface RalphLoopEvents {
  onProgress?: (state: RalphLoopState) => void;
  onReview?: (result: ReviewResult) => void;
  onError?: (error: Error) => void;
}

/**
 * RalphLoop is the main orchestrator for the Ralph Loop methodology.
 *
 * It manages the iterative workflow:
 * 1. Plan Generation - Use superpowers skills to create a plan
 * 2. Review - Use reviewer agent to validate the plan
 * 3. Revise (if needed) - Update plan based on review findings
 * 4. Execute - Implement when plan is execution-ready
 *
 * The loop continues until the plan is execution-ready or max iterations reached.
 */
export class RalphLoop {
  private stateManager: StateManager;
  private planGenerator: PlanGenerator;
  private reviewAgent: ReviewAgent;
  private logger: Logger;
  private options: RalphLoopOptions;
  private events: RalphLoopEvents;

  constructor(
    stateManager: StateManager,
    planGenerator: PlanGenerator,
    reviewAgent: ReviewAgent,
    logger: Logger,
    options: RalphLoopOptions,
    events: RalphLoopEvents = {}
  ) {
    this.stateManager = stateManager;
    this.planGenerator = planGenerator;
    this.reviewAgent = reviewAgent;
    this.logger = logger;
    this.options = options;
    this.events = events;
  }

  /**
   * Start a new Ralph Loop with the given goal
   */
  async start(goal: string): Promise<RalphLoopState> {
    this.logger.info('Starting Ralph Loop', { goal });

    // Initialize a new loop state
    const state = await this.stateManager.initializeNewLoop(
      goal,
      this.options.maxIterations
    );

    // Emit initial progress
    this.emitProgress(state);

    // Start the loop
    await this.runLoop();

    return this.stateManager.getCurrentState()!;
  }

  /**
   * Resume an existing Ralph Loop from a saved state
   */
  async resume(loopId: string): Promise<RalphLoopState | null> {
    this.logger.info('Resuming Ralph Loop', { loopId });

    const state = await this.stateManager.load(loopId);
    if (!state) {
      this.logger.error('Could not find state for loop', { loopId });
      return null;
    }

    // Emit progress
    this.emitProgress(state);

    // Continue the loop
    await this.runLoop();

    return this.stateManager.getCurrentState()!;
  }

  /**
   * Run the main Ralph Loop
   */
  private async runLoop(): Promise<void> {
    const state = this.stateManager.getCurrentState();
    if (!state) {
      throw new Error('No active state');
    }

    // Continue looping until we reach a terminal state
    while (
      state.status !== 'completed' &&
      state.status !== 'failed'
    ) {
      // Check for max iterations
      if (this.stateManager.hasReachedMaxIterations()) {
        this.logger.warn('Max iterations reached, stopping loop');
        await this.stateManager.markFailed('Max iterations reached');
        break;
      }

      // Execute the current phase
      try {
        switch (state.status) {
          case 'planning':
            await this.executePlanningPhase();
            break;
          case 'reviewing':
            await this.executeReviewPhase();
            break;
          case 'revising':
            await this.executeRevisionPhase();
            break;
          case 'implementing':
            await this.executeImplementationPhase();
            break;
          default:
            throw new Error(`Unknown status: ${state.status}`);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        this.logger.error('Phase execution failed', { error: errorMessage });
        await this.stateManager.markFailed(errorMessage);
        this.emitError(error instanceof Error ? error : new Error(errorMessage));
        break;
      }

      // Emit progress after each phase
      this.emitProgress(this.stateManager.getCurrentState()!);
    }

    this.logger.info('Ralph Loop completed', {
      status: this.stateManager.getCurrentState()?.status,
    });
  }

  /**
   * Execute the planning phase
   */
  private async executePlanningPhase(): Promise<void> {
    this.logger.info('Executing planning phase');

    const state = this.stateManager.getCurrentState();
    if (!state) throw new Error('No active state');

    // Generate the plan
    const result = await this.planGenerator.generatePlan({
      goal: state.goal,
    });

    if (!result.success || !result.plan) {
      throw new Error(`Plan generation failed: ${result.error}`);
    }

    // Save the plan and update state
    await this.stateManager.setPlan(result.plan);
    await this.stateManager.updateStatus('reviewing');

    this.logger.info('Planning phase completed', { planId: result.plan.id });
  }

  /**
   * Execute the review phase
   */
  private async executeReviewPhase(): Promise<void> {
    this.logger.info('Executing review phase');

    const state = this.stateManager.getCurrentState();
    if (!state) throw new Error('No active state');
    if (!state.plan) throw new Error('No plan to review');

    // Review the plan
    const reviewResult = await this.reviewAgent.reviewPlan(state.plan);

    // Save the review
    await this.stateManager.addReview(reviewResult);

    // Emit review event
    this.emitReview(reviewResult);

    // Determine next state based on review
    if (reviewResult.status === 'execution-ready') {
      await this.stateManager.updateStatus('implementing');
    } else if (reviewResult.status === 'needs-revision') {
      await this.stateManager.updateStatus('revising');
    } else {
      // significant-revision-recommended
      this.logger.warn('Significant revision recommended - stopping');
      await this.stateManager.markFailed('Significant revision required');
    }

    this.logger.info('Review phase completed', {
      status: reviewResult.status,
    });
  }

  /**
   * Execute the revision phase
   */
  private async executeRevisionPhase(): Promise<void> {
    this.logger.info('Executing revision phase');

    const state = this.stateManager.getCurrentState();
    if (!state) throw new Error('No active state');
    if (!state.plan) throw new Error('No plan to revise');

    // Get the latest review for revision guidance
    const latestReview = this.stateManager.getLatestReview();
    if (!latestReview) {
      throw new Error('No review to base revisions on');
    }

    // In a real implementation, this would:
    // 1. Analyze the findings from the review
    // 2. Use superpowers skills to revise the plan
    // 3. Generate an updated plan

    // For this implementation, we simulate a revision
    this.logger.info('Revising plan based on review findings', {
      findingsCount: latestReview.findings.length,
    });

    // Update the plan's updatedAt timestamp
    state.plan.updatedAt = new Date();
    await this.stateManager.setPlan(state.plan);

    // Go back to review phase
    await this.stateManager.updateStatus('reviewing');

    this.logger.info('Revision phase completed');
  }

  /**
   * Execute the implementation phase
   */
  private async executeImplementationPhase(): Promise<void> {
    this.logger.info('Executing implementation phase');

    const state = this.stateManager.getCurrentState();
    if (!state) throw new Error('No active state');
    if (!state.plan) throw new Error('No plan to implement');

    // Verify we have an execution-ready review
    if (!this.stateManager.isExecutionReady()) {
      throw new Error('Plan is not execution-ready');
    }

    // In a real implementation, this would:
    // 1. Execute each task in the plan
    // 2. Track implementation progress
    // 3. Handle task failures and retries
    // 4. Update state after each task

    // For this implementation, we simulate successful implementation
    this.logger.info('Implementing plan', {
      taskCount: state.plan.tasks.length,
    });

    // Mark all tasks as completed
    for (const task of state.plan.tasks) {
      task.status = 'completed';
    }

    // Mark the loop as completed
    await this.stateManager.markCompleted();

    this.logger.info('Implementation phase completed');
  }

  /**
   * Emit progress event
   */
  private emitProgress(state: RalphLoopState): void {
    if (this.events.onProgress) {
      try {
        this.events.onProgress(state);
      } catch (error) {
        this.logger.warn('Progress callback failed', { error });
      }
    }
  }

  /**
   * Emit review event
   */
  private emitReview(result: ReviewResult): void {
    if (this.events.onReview) {
      try {
        this.events.onReview(result);
      } catch (error) {
        this.logger.warn('Review callback failed', { error });
      }
    }
  }

  /**
   * Emit error event
   */
  private emitError(error: Error): void {
    if (this.events.onError) {
      try {
        this.events.onError(error);
      } catch {
        // Ignore callback errors
      }
    }
  }
}
