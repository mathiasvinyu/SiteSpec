import { describe, it, expect } from 'vitest';
import { handleChangesCommand } from '../src/commands/changes-command.js';
import path from 'node:path';

describe('CLI Analyst Commands', () => {
  it('formats recent changes command output properly', async () => {
    const projectRoot = path.resolve(__dirname, '../../../');
    const output = await handleChangesCommand(['--days', '14'], projectRoot);
    expect(output).toContain('=== Recent Activity & Change Intelligence ===');
    expect(output).toContain('Window:');
  });
});

