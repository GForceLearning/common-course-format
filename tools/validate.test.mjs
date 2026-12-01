// Every file in examples/ must validate; every file in examples/invalid/ must not.
// Every JSON example in AGENTS.md must validate too, so the agent instructions can't drift from the schema.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createValidator, validateFile, checkReferences } from './validate.mjs';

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

test('invalid: dangling-reference.json names the missing id and its path', () => {
  const doc = JSON.parse(
    readFileSync(join(root, 'examples/invalid/dangling-reference.json'), 'utf8'),
  );
  const errors = checkReferences(doc);
  assert.equal(errors.length, 1);
  assert.equal(errors[0].instancePath, '/startSlideId');
  assert.match(errors[0].message, /no slide with id "s-missing"/);
});

const agentDoc = readFileSync(join(root, 'AGENTS.md'), 'utf8');
const agentExamples = [...agentDoc.matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => m[1]);

test('AGENTS.md has at least one JSON example', () => {
  assert.ok(agentExamples.length > 0);
});

agentExamples.forEach((text, i) => {
  test(`valid: AGENTS.md JSON example ${i + 1}`, () => {
    const ok = validate(JSON.parse(text));
    assert.equal(ok, true, JSON.stringify(validate.errors, null, 2));
  });
});
