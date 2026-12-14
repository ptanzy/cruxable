import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkDocumentation, checkB3OperationalRoute, repositoryDocuments } from '../../scripts/check-documentation.mjs';

const repository = repositoryDocuments(fileURLToPath(new URL('../..', import.meta.url)));
const milestone = 'docs/milestones/POC/MILESTONE_PLAN.md';
const register = 'docs/master/STRATEGIC_DECISION_REGISTER.md';
const report = 'docs/work_units/CRX-POC-WU06/R06_STRATEGIC_RECONCILIATION.md';

function modifiedDocument(path, from, to) {
  const original = repository.read(path);
  assert.ok(original.includes(from));
  const changed = original.replace(from, to);
  return checkDocumentation({
    ...repository,
    read: file => file === path ? changed : repository.read(file),
  });
}

test('the authoritative documentation and historical review receipt reconcile', () => {
  assert.deepEqual(checkDocumentation(repository), []);
});

test('incorrect order, unknown modules and unmet dependencies are reported', () => {
  assert.ok(modifiedDocument(milestone, 'WU07 → WU10', 'WU10 → WU07')
    .some(error => error.includes('Canonical POC order')));
  assert.ok(modifiedDocument(milestone, 'LEARN-01 R01 partial', 'UNKNOWN-99 R01')
    .some(error => error.includes('unknown module UNKNOWN-99')));
  assert.ok(modifiedDocument(milestone, 'WU07, WU04, WU05', 'WU08, WU04, WU05')
    .some(error => error.includes('out-of-order prerequisite WU08')));
});

test('missing authority, anchors, dispositions and recommendation evidence are reported', () => {
  assert.ok(modifiedDocument('docs/governance/DEVELOPMENT_WORKFLOW.md',
    '](../../PROJECT_STATE.md)', '](missing.md)').some(error => error.includes('conflicting authority')));
  assert.ok(modifiedDocument(register, '#documentation-authority', '#missing-anchor')
    .some(error => error.includes('Broken documentation reference')));
  assert.ok(modifiedDocument(register, 'Shop/privacy | Modify', 'Shop/privacy | Accept')
    .some(error => error.includes('for R12')));
  assert.ok(modifiedDocument(register, '| R23 | Keep optional', '| R00 | Keep optional')
    .some(error => error.includes('for R23')));
});

test('missing review evidence and contradictory or premature implementation status are reported', () => {
  assert.ok(modifiedDocument(report, '| COVERAGE.md |', '| absent.md |')
    .some(error => error.includes('receipt for COVERAGE.md')));

  assert.ok(modifiedDocument('PROJECT_STATE.md',
    '| WU07–WU11 | planned', '| WU07–WU11 | implemented')
    .some(error => error.includes('invalid project status for WU07')));

  assert.ok(modifiedDocument('PROJECT_STATE.md',
    '| WU06 R06 Google authentication | verified',
    '| WU06 R06 Google authentication | development-built')
    .some(error => error.includes('exceeds the recorded authentication evidence')));

  assert.ok(modifiedDocument('PROJECT_STATE.md',
    '| WU06 A03 live verification | verified',
    '| WU06 A03 live verification | open')
    .some(error => error.includes('WU06 acceptance requires resolution of A03')));

  assert.ok(modifiedDocument('docs/master/MODULE_INDEX.json',
    '"status": "wu06-accepted-applicable-slots"', '"status": "implemented"')
    .some(error => error.includes('module index contradicts')));
});


const b3Guide = 'docs/work_units/CRX-POC-WU07B/FOCUSED_CONTEXT.md';
const b3Route = 'docs/work_units/CRX-POC-WU07B/CURRENT_B3_DELIVERY.json';
const workflow = 'docs/governance/DEVELOPMENT_WORKFLOW.md';
function routeMutation(path, from, to) {
  const original = repository.read(path);
  assert.ok(original.includes(from));
  return checkB3OperationalRoute({ ...repository, read: file => file === path ? original.replace(from, to) : repository.read(file) });
}

test('current B3 route and governance are consistent', () => {
  assert.deepEqual(checkB3OperationalRoute(repository), []);
  const route = JSON.parse(repository.read(b3Route));
  assert.ok(routeMutation(b3Guide, '| publicApplicatorRevision | `' + route.publicApplicatorRevision + '` |', '| publicApplicatorRevision | `3` |')
    .some(error => error.includes('publicApplicatorRevision')));
  assert.ok(routeMutation(b3Guide, '| protectedPaths | `' + route.protectedPaths + '` |', '| protectedPaths | `1` |')
    .some(error => error.includes('protectedPaths')));
  assert.ok(routeMutation(b3Guide, 'historical R01', 'operative R01').some(error => error.includes('historical R01')));
  assert.ok(routeMutation(workflow, '../work_units/CRX-POC-WU07B/WORK_REQUEST.md', '../work_units/CRX-POC-WU06/WORK_REQUEST.md')
    .some(error => error.includes('Implementation authorization')));
  assert.ok(routeMutation(b3Route, 'pending-owner-approval', 'accepted').some(error => error.includes('operational record')));
  assert.ok(checkB3OperationalRoute({...repository,exists: file => file === b3Route ? false : repository.exists(file)})
    .some(error => error.includes('Missing current B3')));
});
