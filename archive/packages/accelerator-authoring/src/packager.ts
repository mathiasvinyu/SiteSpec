import fs from 'node:fs/promises';
import path from 'node:path';
import { Accelerator } from '@sitespec/accelerator-framework';
import { validateAccelerator } from '@sitespec/accelerator-validation';

export class AcceleratorPackager {
  public async packageAndSave(accelerator: Accelerator, outputFilePath: string): Promise<void> {
    const val = validateAccelerator(accelerator);
    if (!val.valid) {
      throw new Error(`Cannot package invalid accelerator: ${val.diagnostics.map(d => `${d.path}: ${d.message}`).join(', ')}`);
    }

    await fs.mkdir(path.dirname(outputFilePath), { recursive: true });
    await fs.writeFile(outputFilePath, JSON.stringify(accelerator, null, 2), 'utf-8');
  }

  public async loadPackage(packageFilePath: string): Promise<Accelerator> {
    const raw = await fs.readFile(packageFilePath, 'utf-8');
    const parsed = JSON.parse(raw);
    const val = validateAccelerator(parsed);
    if (!val.valid) {
      throw new Error(`Invalid accelerator package at ${packageFilePath}: ${val.diagnostics.map(d => d.message).join(', ')}`);
    }
    return parsed as Accelerator;
  }
}

