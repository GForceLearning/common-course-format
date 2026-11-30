#!/usr/bin/env node
// Validates Common Course Format (CCF) files against the JSON Schema in this repository.
//
//   npx ccf-validate my-course/course.ccf.json [more files...]
//   node tools/validate.mjs examples/*.ccf.json
//
// Exit code 0 when every file is valid, 1 when any file is invalid, 2 on a usage error.
// This checks the shape of a document only. It does not check that ids a document
// refers to exist (see the open issue on cross-reference checks).

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const here = dirname(fileURLToPath(import.meta.url));
export const SCHEMA_PATH = join(here, '..', 'schema', 'ccf-0.1.schema.json');

export function createValidator(schemaPath = SCHEMA_PATH) {
  const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
  const ajv = new Ajv2020({
    allErrors: true,
    strict: true,
    // if/then branches legitimately require properties declared on the parent.
    strictRequired: false,
    allowUnionTypes: true,
    discriminator: true,
  });
  addFormats(ajv);
  return ajv.compile(schema);
}

export function validateFile(validate, file) {
  let doc;
  try {
    doc = JSON.parse(readFileSync(file, 'utf8'));
  } catch (err) {
    return { valid: false, errors: [{ instancePath: '', message: `not readable JSON: ${err.message}` }] };
  }
  const valid = validate(doc);
  return { valid, errors: valid ? [] : validate.errors };
}

function main(argv) {
  const files = argv.filter((a) => !a.startsWith('-'));
  if (files.length === 0 || argv.includes('--help') || argv.includes('-h')) {
    console.error('Usage: ccf-validate <file.ccf.json> [more files...]');
    return 2;
  }
  const validate = createValidator();
  let failed = 0;
  for (const file of files) {
    const { valid, errors } = validateFile(validate, file);
    if (valid) {
      console.log(`ok    ${file}`);
    } else {
      failed++;
      console.log(`FAIL  ${file}`);
      for (const e of errors.slice(0, 20)) {
        console.log(`      ${e.instancePath || '/'} ${e.message}`);
      }
      if (errors.length > 20) console.log(`      ...and ${errors.length - 20} more`);
    }
  }
  return failed ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.exitCode = main(process.argv.slice(2));
}
