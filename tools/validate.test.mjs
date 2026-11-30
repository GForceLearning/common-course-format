// Every file in examples/ must validate; every file in examples/invalid/ must not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createValidator, validateFile } from './validate.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const validate = createValidator();
const list = (dir) =>
  readdirSync(join(root, dir))
    .filter((f) => f.endsWith('.json'))
    .map((f) => join(root, dir, f));

for (const file of list('examples')) {
  test(`valid: ${file.slice(root.length + 1)}`, () => {
    const { valid, errors } = validateFile(validate, file);
    assert.equal(valid, true, JSON.stringify(errors, null, 2));
  });
}

for (const file of list('examples/invalid')) {
  test(`invalid: ${file.slice(root.length + 1)}`, () => {
    const { valid } = validateFile(validate, file);
    assert.equal(valid, false, 'expected this file to fail validation');
  });
}
