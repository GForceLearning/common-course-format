#!/usr/bin/env node
// Validates Common Course Format (CCF) files against the JSON Schema in this repository.
//
//   npx ccf-validate my-course/course.ccf.json [more files...]
//   node tools/validate.mjs examples/*.ccf.json
//
// Exit code 0 when every file is valid, 1 when any file is invalid, 2 on a usage error.
// This checks the shape of a document against the schema, and then checks that
// every id a document refers to actually exists (a second pass, since a JSON
// Schema cannot express cross-references).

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

// Field name -> the kind of id it must name. Singular and plural forms share
// a kind, as do the suffixed variants (resultsSlideId, imageAssetId, ...).
// Only fields whose targets are collections named at the top level of a
// document are listed here; ids that live inside a nested construct (choice
// ids, cue point ids, block ids inside a question and the like) are out of
// scope for this pass.
const REFERENCE_TARGETS = {
  startSlideId: 'slide',
  slideId: 'slide',
  introSlideId: 'slide',
  resultsSlideId: 'slide',
  linkSlideId: 'slide',
  slideIds: 'slide',
  sectionId: 'section',
  questionId: 'question',
  questionIds: 'question',
  quizId: 'quiz',
  reportedQuizId: 'quiz',
  poolId: 'pool',
  poolIds: 'pool',
  layerId: 'layer',
  passLayerId: 'layer',
  failLayerId: 'layer',
  assetId: 'asset',
  assetIds: 'asset',
  imageAssetId: 'asset',
  mediaAssetId: 'asset',
  transcriptAssetId: 'asset',
  posterAssetId: 'asset',
  coverImageAssetId: 'asset',
  captionsAssetId: 'asset',
  entryAssetId: 'asset',
  avatarAssetId: 'asset',
  objectId: 'object',
  targetObjectId: 'object',
  highlightObjectId: 'object',
  acceptObjectIds: 'object',
  hideBaseObjectIds: 'object',
  blockId: 'block',
  actionGroupId: 'actionGroup',
  layoutId: 'layout',
  variableId: 'variable',
  responseVariableId: 'variable',
};

// The top-level collections each kind of id lives in.
const ID_COLLECTIONS = {
  slide: 'slides',
  section: 'sections',
  question: 'questions',
  quiz: 'quizzes',
  pool: 'questionPools',
  asset: 'assets',
  actionGroup: 'actionGroups',
  layout: 'layouts',
  variable: 'variables',
};

function collectDefinedIds(doc) {
  const defined = {};
  for (const [kind, collection] of Object.entries(ID_COLLECTIONS)) {
    defined[kind] = new Set(
      (doc[collection] ?? []).map((entry) => entry?.id).filter((id) => typeof id === 'string'),
    );
  }
  defined.layer = new Set();
  defined.object = new Set();
  defined.block = new Set();
  // Layers, objects and blocks are nested inside slides (and inside layers
  // themselves), so collect them by walking the whole document. A layer id
  // is checked against every layer in the document, not just the layers of
  // the slide that names it; scoping it per slide is a refinement for later.
  const walk = (node) => {
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (node && typeof node === 'object') {
      for (const [key, value] of Object.entries(node)) {
        if (key === 'layers' && Array.isArray(value)) {
          value.forEach((layer) => {
            if (typeof layer?.id === 'string') defined.layer.add(layer.id);
          });
        }
        if (key === 'objects' && Array.isArray(value)) {
          value.forEach((object) => {
            if (typeof object?.id === 'string') defined.object.add(object.id);
          });
        }
        if (key === 'blocks' && Array.isArray(value)) {
          value.forEach((block) => {
            if (typeof block?.id === 'string') defined.block.add(block.id);
          });
        }
        walk(value);
      }
    }
  };
  walk(doc);
  return defined;
}

// Reports every reference to an id that no entry in the document defines.
// Returns errors shaped like Ajv errors ({ instancePath, message }), with
// instancePath pointing at the dangling reference itself.
export function checkReferences(doc) {
  const defined = collectDefinedIds(doc);
  const errors = [];
  const walk = (node, path) => {
    if (Array.isArray(node)) {
      node.forEach((entry, index) => walk(entry, `${path}/${index}`));
      return;
    }
    if (node && typeof node === 'object') {
      for (const [key, value] of Object.entries(node)) {
        const kind = REFERENCE_TARGETS[key];
        if (kind) {
          const values = Array.isArray(value) ? value : [value];
          values.forEach((id, index) => {
            const instancePath = Array.isArray(value)
              ? `${path}/${key}/${index}`
              : `${path}/${key}`;
            if (typeof id === 'string' && !defined[kind].has(id)) {
              errors.push({
                instancePath,
                message: `dangling reference: no ${kind} with id "${id}"`,
              });
            }
          });
        }
        walk(value, `${path}/${key}`);
      }
    }
  };
  walk(doc, '');
  return errors;
}

export function validateFile(validate, file) {
  let doc;
  try {
    doc = JSON.parse(readFileSync(file, 'utf8'));
  } catch (err) {
    return { valid: false, errors: [{ instancePath: '', message: `not readable JSON: ${err.message}` }] };
  }
  const valid = validate(doc);
  if (!valid) return { valid, errors: validate.errors };
  // Schema-valid documents still fail when they name an id that does not
  // exist anywhere in the document.
  const referenceErrors = checkReferences(doc);
  return { valid: referenceErrors.length === 0, errors: referenceErrors };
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
