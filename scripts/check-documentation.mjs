import { readFileSync, statSync } from 'node:fs';
import { dirname, posix, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const milestone = 'docs/milestones/POC/MILESTONE_PLAN.md';
const index = 'docs/master/MODULE_INDEX.json';
const workflow = 'docs/governance/DEVELOPMENT_WORKFLOW.md';
const decisions = 'docs/master/STRATEGIC_DECISION_REGISTER.md';
const state = 'PROJECT_STATE.md';
const report = 'docs/work_units/CRX-POC-WU06/R06_STRATEGIC_RECONCILIATION.md';
const order = ['WU07', 'WU10', 'WU08', 'WU09', 'WU11'];
const pastOrder = ['WU00', 'WU01', 'WU02', 'WU03', 'WU04', 'WU05', 'WU06'];
const modified = new Set(['R11', 'R12', 'R23']);
const historicalReports = [
  'A-executive-assessment.md',
  'B-documentation-inventory.md',
  'B-module-document-inventory.md',
  'B-work-unit-document-inventory.md',
  'C-existing-roadmap.md',
  'COVERAGE.md',
  'D-recommended-roadmap.md',
  'E-dependency-analysis.md',
  'F-future-architecture.md',
  'G-educational-architecture.md',
  'H-product-ux.md',
  'I-resource-infrastructure.md',
  'J-business-release.md',
  'K-documentation-reconciliation.md',
  'L-improvement-register.md',
  'M-wu07-readiness.md',
  'N-decisions-to-preserve.md',
  'O-next-actions.md',
];
const authority = new Map([
  ['Mission and permanent principles', 'docs/governance/PRODUCT_CONSTITUTION.md'],
  ['Approved strategic changes', decisions],
  ['Strategic milestones', 'docs/master/MASTER_ROADMAP.md'],
  ['Module definitions and boundaries', 'docs/master/MASTER_MODULE_REGISTER.md'],
  ['Execution order and WU prerequisites', milestone],
  ['Accepted technical boundaries', 'ARCHITECTURE.md'],
  ['Accepted baseline and candidate status', state],
  ['Implementation authorization', 'docs/work_units/CRX-POC-WU06/WORK_REQUEST.md'],
  ['Mandatory verification', 'docs/work_units/CRX-POC-WU06/ACCEPTANCE_MATRIX.md'],
]);

function rows(markdown) {
  return markdown.split(/\r?\n/).filter(line => line.startsWith('| '))
    .map(line => line.slice(1, -1).split('|').map(cell => cell.trim()));
}

function links(text) {
  return [...text.matchAll(/\]\(([^)]+)\)/g)].map(match => match[1]);
}

function localTarget(source, url) {
  const [path, anchor] = url.split('#');
  return [path ? posix.normalize(posix.join(posix.dirname(source), decodeURIComponent(path))) : source,
    anchor && decodeURIComponent(anchor)];
}

function anchors(markdown) {
  const seen = new Map();
  const result = new Set();
  for (const [, title] of markdown.matchAll(/^#{1,6} +(.+)$/gm)) {
    const id = title.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/ /g, '-');
    const duplicate = seen.get(id) ?? 0;
    seen.set(id, duplicate + 1);
    result.add(duplicate ? `${id}-${duplicate}` : id);
  }
  return result;
}

const b3Root = 'docs/work_units/CRX-POC-WU07B/';
const b3Guide = b3Root + 'FOCUSED_CONTEXT.md';
const b3Route = b3Root + 'CURRENT_B3_DELIVERY.json';

// The machine-readable route is the current parameter authority; the outer
// delivery verification additionally binds it to actual archive manifests.
// This check never opens protected material in the public checkout.
export function checkB3OperationalRoute({ read, exists }) {
  const errors = [];
  const candidate = read(state).match(/Current candidate: B3 (R[0-9]+), engineering only, technical acceptance pending/);
  if (!candidate && !exists(b3Route)) return errors;
  if (!exists(b3Route) || !exists(b3Guide)) return ['Missing current B3 operational route'];
  let route;
  try { route = JSON.parse(read(b3Route)); } catch { return ['Invalid current B3 operational record']; }
  const fields = ['workUnit', 'candidate', 'publicApplicatorRevision', 'publicBaseline', 'protectedBaseline', 'publicPaths', 'protectedPaths', 'applicationStatus'];
  if (!route || typeof route !== 'object' || Array.isArray(route) ||
      Object.keys(route).length !== fields.length || fields.some(field => !Object.hasOwn(route, field)) ||
      route.workUnit !== 'CRX-POC-WU07B' || !/^R[0-9]+$/.test(route.candidate ?? '') ||
      (candidate && route.candidate !== candidate[1]) ||
      !['pending-owner-approval'].includes(route.applicationStatus) ||
      !['publicBaseline','protectedBaseline'].every(key => typeof route[key] === 'string' && /^[a-f0-9]{40}$/.test(route[key])) ||
      !['publicApplicatorRevision','publicPaths','protectedPaths'].every(key => Number.isSafeInteger(route[key]) && route[key] > 0)) {
    return ['Invalid or contradictory current B3 operational record'];
  }
  const guide = read(b3Guide);
  const parts = guide.split('\n## Current B3 delivery route\n');
  if (parts.length !== 2 || !/^## B3 context and delivery[^\n]*historical R01/m.test(parts[0])) {
    errors.push('Missing current B3 route or historical R01 label');
  } else {
    const activeRows = rows(parts[1]);
    for (const key of fields) {
      const matching = activeRows.filter(row => row[0] === key);
      if (matching.length !== 1 || matching[0][1] !== '`' + String(route[key]) + '`') errors.push(`Current B3 route disagrees with operational record: ${key}`);
    }
    if (!links(parts[1]).some(link => localTarget(b3Guide, link)[0] === b3Route)) errors.push('Current B3 guide lacks operational record reference');
  }
  const workflowRows = rows(read(workflow));
  const expected = new Map([
    ['Implementation authorization', [b3Root + 'WORK_REQUEST.md']],
    ['Mandatory verification', [b3Root + 'ACCEPTANCE_MATRIX.md']],
    ['Executed evidence', [b3Root + 'ACCEPTANCE_MATRIX.md']],
    ['Current exchange route', [b3Guide, b3Route]],
  ]);
  for (const [label, targets] of expected) {
    const matches = workflowRows.filter(row => row[0] === label);
    if (matches.length !== 1 || !targets.every(target => links(matches[0][1]).some(link => localTarget(workflow, link)[0] === target)) ||
        (label !== 'Current exchange route' && !matches[0][1].includes('historical WU06'))) errors.push(`Missing current B3 governance authority: ${label}`);
  }
  return errors;
}

// Read-only. Structured tables define scope; historical prose and references do not affect status.
export function checkDocumentation({ read, exists }) {
  const errors = checkB3OperationalRoute({ read, exists });
  const scheduleText = read(milestone);
  const schedule = rows(scheduleText).filter(([id]) => /^WU\d{2}$/.test(id));
  const ids = schedule.map(([id]) => id);
  const declaration = scheduleText.match(/^\*\*Canonical remaining execution order:\*\* (.+?)\.$/m)?.[1];
  if (ids.join(' → ') !== [...pastOrder, ...order].join(' → ') || declaration !== order.join(' → ')) {
    errors.push('Canonical POC order or work-unit IDs are incorrect');
  }

  const { modules } = JSON.parse(read(index));
  const byId = new Map(modules.map(module => [module.id, module]));
  if (byId.size !== modules.length || modules.some(module =>
    module.dependencies.some(id => id === module.id || !byId.has(id)))) {
    errors.push('Module index has a duplicate, self dependency or unknown dependency');
  }
  for (const [id, , prerequisites, scope] of schedule) {
    for (const prerequisite of prerequisites.match(/WU\d{2}/g) ?? []) {
      const position = ids.indexOf(prerequisite);
      if (position === -1 || position >= ids.indexOf(id)) {
        errors.push(`${id} has an unknown or out-of-order prerequisite ${prerequisite}`);
      }
    }
    for (const module of scope.match(/[A-Z]+-\d{2}/g) ?? []) {
      if (!byId.has(module)) errors.push(`${id} references unknown module ${module}`);
    }
  }
  const required = { WU07: ['WU06'], WU10: ['WU07'], WU08: ['WU10', 'WU06'],
    WU09: ['WU08'], WU11: order.slice(0, 4) };
  for (const [id, dependencies] of Object.entries(required)) {
    const prerequisites = schedule.find(row => row[0] === id)?.[2] ?? '';
    for (const dependency of dependencies) {
      if (!(prerequisites.match(/WU\d{2}/g) ?? []).includes(dependency)) {
        errors.push(`${id} is missing prerequisite ${dependency}`);
      }
    }
  }

  const authorityRows = rows(read(workflow));
  for (const [category, expected] of authority) {
    const matching = authorityRows.filter(row => row[0] === category);
    if (matching.length !== 1 || !links(matching[0][1]).some(link => localTarget(workflow, link)[0] === expected)) {
      errors.push(`Missing or conflicting authority for ${category}`);
    }
  }

  const decisionRows = rows(read(decisions));
  for (let number = 1; number <= 29; number++) {
    const id = `R${String(number).padStart(2, '0')}`;
    const candidates = decisionRows.filter(row => row[0] === id);
    const adoption = candidates.find(row => row.length === 4);
    const evidence = candidates.find(row => row.length === 5);
    if (candidates.length !== 2 || adoption?.[2] !== (modified.has(id) ? 'Modify' : 'Accept') ||
        !links(adoption?.[3] ?? '').length || !evidence?.slice(1).every(Boolean)) {
      errors.push(`Missing disposition, authority or reconciliation evidence for ${id}`);
    }
    if (number <= 9) {
      const ownerDecision = decisionRows.filter(row => row[0] === `SD-0${number}`);
      if (ownerDecision.length !== 1 || !ownerDecision[0][1]) errors.push(`Missing or duplicate SD-0${number}`);
    }
  }

  const status = new Map([
    ['WU01–WU05 baseline', ['accepted']],
    ['WU06', ['candidate', 'accepted']],
    ['WU06 R06 Google authentication', ['owner-reported', 'development-built', 'verified']],
    ['WU06 R06 strategic reconciliation', ['documented']],
    ['WU06 A03 live verification', ['open', 'verified']],
    ['WU07–WU11', ['planned']],
  ]);
  const statusRows = rows(read(state));
  for (const [label, allowed] of status) {
    const matching = statusRows.filter(row => row[0] === label);
    if (matching.length !== 1 || !allowed.includes(matching[0][1]) || !matching[0][2]) {
      errors.push(`Missing, contradictory or invalid project status for ${label}`);
    }
  }
  const statusOf = label => statusRows.find(row => row[0] === label)?.[1];
  const wu06Modules = ['CORE-05', 'CORE-08', 'LEARN-02'];
  const futureModules = ['ACAD-02', 'ACAD-07', 'ACAD-09', 'BRAIN-01', 'EDU-01', 'EDU-03', 'PROG-01'];
  const expectedModuleStatus = statusOf('WU06') === 'accepted' ?
    'wu06-accepted-applicable-slots' : 'wu06-candidate-partial';
  if (wu06Modules.some(id => byId.get(id)?.status !== expectedModuleStatus) ||
      futureModules.some(id => byId.get(id)?.status !== 'planned')) {
    errors.push('The module index contradicts WU06 candidate scope or future module status');
  }
  if ((statusOf('WU06') === 'accepted' || statusOf('WU06 A03 live verification') === 'verified') &&
      statusOf('WU06 R06 Google authentication') !== 'verified') {
    errors.push('The WU06 acceptance or A03 status exceeds the recorded authentication evidence');
  }
  if (statusOf('WU06') === 'accepted' && statusOf('WU06 A03 live verification') !== 'verified') {
    errors.push('WU06 acceptance requires resolution of A03');
  }

  const reportRows = rows(read(report));
  for (const file of historicalReports) {
    const matching = reportRows.filter(row => row[0] === file);
    if (matching.length !== 1 || !/^[a-f0-9]{64}$/.test(matching[0][1] ?? '')) {
      errors.push(`Missing or invalid strategic review receipt for ${file}`);
    }
  }
  const coverage = reportRows.filter(([id]) => /^\d{1,2}$/.test(id));
  if (coverage.length !== 36 || coverage.some(([id, status, evidence], offset) =>
    Number(id) !== offset + 1 || !['Completed', 'Partially completed', 'Not applicable', 'Blocked'].includes(status) || !evidence)) {
    errors.push('R06 assignment coverage must account for all 36 sections in order');
  }

  const matrixPaths = reportRows.flatMap(row => /^(Created|Modified)$/.test(row[1] ?? '')
    ? links(row[0]).map(link => localTarget(report, link)[0]) : []);
  const docs = new Set([milestone, workflow, decisions, state, report, ...matrixPaths]);
  if (exists(b3Route)) for (const name of ['FOCUSED_CONTEXT.md','WORK_REQUEST.md','ACCEPTANCE_MATRIX.md','TECHNICAL_SPEC.md','B3_TECHNICAL_CONTRACT.md']) docs.add(b3Root + name);
  for (const source of docs) {
    if (!source.endsWith('.md') || !exists(source)) continue;
    for (const link of links(read(source))) {
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(link)) continue;
      const [target, anchor] = localTarget(source, link);
      if (!exists(target) || (anchor && target.endsWith('.md') && !anchors(read(target)).has(anchor))) {
        errors.push(`Broken documentation reference in ${source}: ${link}`);
      }
    }
  }
  return errors;
}

export function repositoryDocuments(root) {
  return {
    read: path => readFileSync(resolve(root, path), 'utf8'),
    exists: path => statSync(resolve(root, path), { throwIfNoEntry: false }) !== undefined,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const errors = checkDocumentation(repositoryDocuments(root));
  if (errors.length) {
    process.exitCode = 1;
    for (const error of errors) process.stderr.write(`${error}\n`);
  } else {
    process.stdout.write('Documentation consistency checks passed\n');
  }
}
