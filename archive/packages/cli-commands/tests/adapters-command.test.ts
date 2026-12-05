import { describe, it, expect, vi } from 'vitest';
import { Command } from 'commander';
import { registerAdaptersCommand, createDefaultRegistry } from '../src/adapters.js';

describe('CLI Adapters Command', () => {
  it('registers and lists adapters in JSON format', async () => {
    const program = new Command();
    const registry = createDefaultRegistry();
    registerAdaptersCommand(program, registry);

    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await program.parseAsync(['node', 'test', 'adapters', 'list']);
    expect(logSpy).toHaveBeenCalled();
    const output = JSON.parse(logSpy.mock.calls[0][0]);
    expect(output.some((a: any) => a.id === 'nextjs')).toBe(true);
    expect(output.some((a: any) => a.id === 'sanity')).toBe(true);
    expect(output.some((a: any) => a.id === 'vercel')).toBe(true);
    logSpy.mockRestore();
  });

  it('inspects specific adapter capabilities', async () => {
    const program = new Command();
    const registry = createDefaultRegistry();
    registerAdaptersCommand(program, registry);

    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await program.parseAsync(['node', 'test', 'adapters', 'inspect', 'nextjs']);
    expect(logSpy).toHaveBeenCalled();
    const output = JSON.parse(logSpy.mock.calls[0][0]);
    expect(output.id).toBe('nextjs');
    expect(output.capabilities.isr).toBe(true);
    logSpy.mockRestore();
  });
});

