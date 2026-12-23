import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';

type ValidationEnvelope = {
  config?: { universalIdentifier?: string };
  errors?: string[];
};

const loadModulesFromDir = async (dirPath: string): Promise<Array<{ file: string; result: ValidationEnvelope }>> => {
  const entries = readdirSync(dirPath)
    .filter((file) => (file.endsWith('.ts') || file.endsWith('.tsx')) && !file.endsWith('.test.ts'))
    .sort();
  const loaded: Array<{ file: string; result: ValidationEnvelope }> = [];

  for (const file of entries) {
    const mod = await import(pathToFileURL(join(dirPath, file)).href);
    loaded.push({ file, result: mod.default as ValidationEnvelope });
  }
  return loaded;
};

describe('SimpleDeck Twenty SDK metadata manifests', () => {
  it('validates all application, role, object, field, view, nav, logic function, and front component definitions with zero errors and unique UUIDs', async () => {
    const root = join(process.cwd(), 'src');
    const seenIds = new Map<string, string>();
    const dirs = [
      'roles',
      'objects',
      'fields',
      'views',
      'navigation-menu-items',
      'logic-functions',
      'front-components',
    ];

    const appMod = await import(pathToFileURL(join(root, 'application-config.ts')).href);
    const allItems: Array<{ label: string; result: ValidationEnvelope }> = [
      { label: 'application-config.ts', result: appMod.default as ValidationEnvelope },
    ];

    for (const dir of dirs) {
      const items = await loadModulesFromDir(join(root, dir));
      for (const item of items) {
        allItems.push({ label: `${dir}/${item.file}`, result: item.result });
      }
    }

    expect(allItems.length).toBeGreaterThanOrEqual(80);

    for (const { label, result } of allItems) {
      expect(result.errors ?? [], `${label} had validation errors`).toEqual([]);
      const id = result.config?.universalIdentifier;
      expect(id, `${label} missing universalIdentifier`).toBeTruthy();
      expect(
        seenIds.has(id!),
        `${label} duplicates universalIdentifier ${id} already used by ${seenIds.get(id!)}`,
      ).toBe(false);
      seenIds.set(id!, label);
    }
  });
});
