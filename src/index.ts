import { RalphLoop } from './orchestrator/RalphLoop';
import { StateManager } from './state/StateManager';
import { Persistence } from './state/Persistence';
import { PlanGenerator } from './planning/PlanGenerator';
import { ReviewAgent } from './review/ReviewAgent';
import { CommandParser, type ParsedCommand } from './cli/CommandParser';
import { createLogger } from './utils/logger';
import type { RalphLoopOptions } from './types';

/**
 * Ralph Loop Plugin for Claude Code
 *
 * This plugin implements the Ralph Loop methodology:
 * 1. Generate a plan using superpowers skills
 * 2. Review the plan using a reviewer agent
 * 3. Revise if needed, or execute if execution-ready
 * 4. Loop until execution-ready or max iterations
 */

interface ClaudeCodePlugin {
  name: string;
  version: string;
  commands: Record<string, (args: string[]) => Promise<void>>;
}

/**
 * Main plugin export
 */
const plugin: ClaudeCodePlugin = {
  name: 'ralph-loop',
  version: '1.0.0',
  commands: {
    'ralph-loop': async (args: string[]) => {
      const parser = new CommandParser(args);

      try {
        const command = parser.parse();
        await executeCommand(command);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`Error: ${errorMessage}`);
        console.log(CommandParser.getHelpText());
        process.exit(1);
      }
    },
  },
};

/**
 * Execute a parsed command
 */
async function executeCommand(command: ParsedCommand): Promise<void> {
  switch (command.command) {
    case 'start':
      await handleStart(command.goal!, command.options);
      break;
    case 'resume':
      await handleResume(command.loopId!, command.options);
      break;
    case 'status':
      await handleStatus(command.loopId!);
      break;
    case 'list':
      await handleList();
      break;
    case 'help':
      console.log(CommandParser.getHelpText());
      break;
    default:
      throw new Error(`Unknown command: ${command.command}`);
  }
}

/**
 * Handle the 'start' command
 */
async function handleStart(goal: string, options: RalphLoopOptions): Promise<void> {
  console.log(`\n🚀 Starting Ralph Loop...`);
  console.log(`Goal: ${goal}\n`);

  const logger = createLogger(options.logLevel || 'info');
  const persistence = new Persistence({}, logger);
  await persistence.initialize();

  const stateManager = new StateManager(persistence, logger, {
    maxIterations: options.maxIterations || 10,
    autoSave: true,
  });

  const planGenerator = new PlanGenerator(logger, options);

  const reviewAgent = new ReviewAgent(logger, {
    reviewerAgentPath: options.reviewerAgentPath || './reviewer/Plan_reviewer_react_V3.md',
    autoApprove: options.autoApprove || false,
  });

  const ralphLoop = new RalphLoop(
    stateManager,
    planGenerator,
    reviewAgent,
    logger,
    options,
    {
      onProgress: (state) => {
        console.log(`\n📊 Progress: ${state.status}`);
        console.log(`   Iteration: ${state.currentIteration}/${state.maxIterations}`);
        if (state.plan) {
          console.log(`   Plan: ${state.plan.id}`);
        }
      },
      onReview: (result) => {
        console.log(`\n🔍 Review completed: ${result.status}`);
        if (result.findings.length > 0) {
          console.log(`   Findings: ${result.findings.length}`);
        }
      },
    }
  );

  const finalState = await ralphLoop.start(goal);

  console.log(`\n${'='.repeat(50)}`);
  if (finalState.status === 'completed') {
    console.log('✅ Ralph Loop completed successfully!');
  } else if (finalState.status === 'failed') {
    console.log('❌ Ralph Loop failed.');
  }
  console.log(`Loop ID: ${finalState.loopId}`);
  console.log(`${'='.repeat(50)}\n`);
}

/**
 * Handle the 'resume' command
 */
async function handleResume(loopId: string, options: RalphLoopOptions): Promise<void> {
  console.log(`\n🔄 Resuming Ralph Loop: ${loopId}\n`);

  const logger = createLogger(options.logLevel || 'info');
  const persistence = new Persistence({}, logger);
  await persistence.initialize();

  const stateManager = new StateManager(persistence, logger, {
    maxIterations: options.maxIterations || 10,
    autoSave: true,
  });

  const planGenerator = new PlanGenerator(logger, options);

  const reviewAgent = new ReviewAgent(logger, {
    reviewerAgentPath: options.reviewerAgentPath || './reviewer/Plan_reviewer_react_V3.md',
    autoApprove: options.autoApprove || false,
  });

  const ralphLoop = new RalphLoop(
    stateManager,
    planGenerator,
    reviewAgent,
    logger,
    options,
    {
      onProgress: (state) => {
        console.log(`📊 Progress: ${state.status} (${state.currentIteration}/${state.maxIterations})`);
      },
    }
  );

  const finalState = await ralphLoop.resume(loopId);

  if (!finalState) {
    console.error(`❌ Could not find loop: ${loopId}`);
    return;
  }

  console.log(`\n${'='.repeat(50)}`);
  console.log(`Loop completed with status: ${finalState.status}`);
  console.log(`${'='.repeat(50)}\n`);
}

/**
 * Handle the 'status' command
 */
async function handleStatus(loopId: string): Promise<void> {
  const logger = createLogger('info');
  const persistence = new Persistence({}, logger);

  const state = await persistence.loadState(loopId);

  if (!state) {
    console.error(`❌ Loop not found: ${loopId}`);
    return;
  }

  console.log(`\n📋 Ralph Loop Status: ${loopId}`);
  console.log(`${'-'.repeat(50)}`);
  console.log(`Status: ${state.status}`);
  console.log(`Goal: ${state.goal}`);
  console.log(`Iteration: ${state.currentIteration}/${state.maxIterations}`);
  console.log(`Started: ${state.startedAt}`);
  if (state.completedAt) {
    console.log(`Completed: ${state.completedAt}`);
  }
  if (state.plan) {
    console.log(`\nPlan: ${state.plan.id}`);
    console.log(`Tasks: ${state.plan.tasks.length}`);
  }
  if (state.reviews.length > 0) {
    console.log(`\nReviews: ${state.reviews.length}`);
    const latest = state.reviews[state.reviews.length - 1];
    console.log(`Latest: ${latest.status} (${latest.reviewedAt})`);
  }
  console.log(`${'-'.repeat(50)}\n`);
}

/**
 * Handle the 'list' command
 */
async function handleList(): Promise<void> {
  const logger = createLogger('info');
  const persistence = new Persistence({}, logger);

  const loopIds = await persistence.listAllStates();

  if (loopIds.length === 0) {
    console.log('\n📭 No saved Ralph Loop states found.\n');
    return;
  }

  console.log(`\n📋 Saved Ralph Loop States (${loopIds.length}):`);
  console.log(`${'-'.repeat(70)}`);
  console.log(`${'Loop ID'.padEnd(30)} | ${'Status'.padEnd(15)} | Iteration`);
  console.log(`${'-'.repeat(70)}`);

  for (const loopId of loopIds) {
    const state = await persistence.loadState(loopId);
    if (state) {
      const id = loopId.substring(0, 28).padEnd(30);
      const status = state.status.padEnd(15);
      console.log(`${id} | ${status} | ${state.currentIteration}/${state.maxIterations}`);
    }
  }

  console.log(`${'-'.repeat(70)}\n`);
}

// Export for Claude Code plugin system
export = plugin;

// Also export for module usage
export { RalphLoop, StateManager, Persistence, PlanGenerator, ReviewAgent };
export { createLogger } from './utils/logger';
export type * from './types';
