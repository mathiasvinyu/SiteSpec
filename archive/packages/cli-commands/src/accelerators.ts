import { Command } from 'commander';
import { registerListCommands } from './accelerators-list.js';
import { registerRecommendCommand } from './accelerators-recommend.js';
import { registerApplyCommand } from './accelerators-apply.js';
import { registerValidateCommand } from './accelerators-validate.js';

export function createAcceleratorsCommand(): Command {
  const acceleratorsCmd = new Command('accelerators')
    .description('Manage, inspect, recommend, and apply industry accelerators');

  registerListCommands(acceleratorsCmd);
  registerRecommendCommand(acceleratorsCmd);
  registerApplyCommand(acceleratorsCmd);
  registerValidateCommand(acceleratorsCmd);

  return acceleratorsCmd;
}

