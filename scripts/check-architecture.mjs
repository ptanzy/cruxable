import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dir = path.join(root, 'node_modules', 'dependency-cruiser');
const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
const executable = path.join(dir, typeof pkg.bin === 'string' ? pkg.bin : pkg.bin['dependency-cruise'] || pkg.bin.depcruise);
const config = path.join(root, 'scripts', 'architecture.config.cjs');
function run(cwd, paths, extra = []) { const result = spawnSync(process.execPath, [executable, '--config', config, '--output-type', 'json', ...extra, ...paths], { cwd, encoding: 'utf8' }); if (result.error)
    throw result.error; let graph; try {
    graph = JSON.parse(result.stdout);
}
catch {
    throw new Error(`Architecture analyzer did not return JSON: ${result.stderr}`);
} return { status: result.status, violations: graph.summary.violations }; }
// JSON reporting returns zero on a successful analysis, even when rules are violated.
// The structured rule severity, not the process status, determines policy violations.
const actual = run(root, ['apps/elementary/src', 'packages/ui/src', 'packages/learning-foundations/src', 'packages/identity/src', 'packages/learner-data/src', 'packages/diagnostics/src', 'packages/intelligence-contracts/src', 'tests/harness/main.tsx'], ['--ts-config', 'tsconfig.json']);
if (actual.status !== 0 || actual.violations.some(v => v.rule.severity === 'error'))
    throw new Error(JSON.stringify(actual));
const fixtures = [
    { name:'intelligence-contract-pure', files:{'packages/intelligence-contracts/src/a.js':"import '../../learner-data/src/a.js';",'packages/learner-data/src/a.js':'export {};'} },
    { name:'intelligence-report-lazy', files:{'apps/elementary/src/a.js':"import './intelligence/a.js';",'apps/elementary/src/intelligence/a.js':'export {};'} },
    { name:'intelligence-reader-lazy', files:{'packages/learner-data/src/a.ts':"import './intelligence/reader.ts';",'packages/learner-data/src/intelligence/reader.ts':'export {};'} },
    { name:'intelligence-certification-lazy', files:{'packages/learner-data/src/a.ts':"import './intelligence/certification.ts';",'packages/learner-data/src/intelligence/certification.ts':'export {};'} },
    { name:'no-protected-intelligence', files:{'apps/elementary/src/a.js':"import '../../../private-intelligence/a.js';",'private-intelligence/a.js':'export {};'} },
    { name: 'positive', files: { 'packages/ui/src/index.tsx': 'export const ok=1;', 'apps/a/src/a.ts': "import {ok} from '../../../packages/ui/src/index.tsx'; export {ok};" } },
    { name: 'no-cycles', files: { 'apps/a/src/a.js': "import './b.js';", 'apps/a/src/b.js': "import './a.js';" } },
    { name: 'firebase-gateway-main-only', files: { 'apps/elementary/src/App.ts': "export const load = () => import('./adult-auth/firebase');", 'apps/elementary/src/adult-auth/firebase.ts': 'export {};' } },
    { name: 'firebase-gateway-lazy', files: { 'apps/elementary/src/main.tsx': "import './adult-auth/firebase';", 'apps/elementary/src/adult-auth/firebase.ts': 'export {};' } },
    { name: 'no-private-ui', files: { 'apps/a/src/a.js': "import '../../../packages/ui/src/private.js';", 'packages/ui/src/private.js': 'export {};' } },
    { name: 'shared-no-app', files: { 'packages/ui/src/a.js': "import '../../../apps/a/src/a.js';", 'apps/a/src/a.js': 'export {};' } },
    { name: 'domain-pure', files: { 'packages/math-domain/src/a.js': "import '../../ui/src/index.js';", 'packages/ui/src/index.js': 'export {};' } },
    { name: 'foundation-pure', files: { 'packages/learning-foundations/src/domain/a.js': "import 'node:http';" } },
    { name: 'foundation-pure', files: { 'packages/learning-foundations/src/storage/a.js': 'export {};', 'packages/learning-foundations/src/domain/a.js': "import '../storage/a.js';" } },
    { name: 'foundation-pure', files: { 'packages/learning-foundations/src/adapter/a.js': "import '../../wallet/a.js';", 'packages/learning-foundations/wallet/a.js': 'export {};' } },
    { name: 'domain-no-adapter', files: { 'packages/learning-foundations/src/domain/a.js': "import '../adapter/a.js';", 'packages/learning-foundations/src/adapter/a.js': 'export {};' } },
    { name: 'runtime-generic', files: { 'packages/learning-foundations/src/runtime/a.js': "import '../domain/a.js';", 'packages/learning-foundations/src/domain/a.js': 'export {};' } },
    { name: 'content-no-math', files: { 'packages/learning-foundations/src/content/a.js': "import '../domain/a.js';", 'packages/learning-foundations/src/domain/a.js': 'export {};' } },
    { name: 'foundation-public', files: { 'packages/other/a.js': "import '../learning-foundations/src/domain/private.js';", 'packages/learning-foundations/src/domain/private.js': 'export {};' } },
    { name: 'no-eager-wu02-shell', files: { 'apps/a/a.js': "import '../../packages/learning-foundations/src/domain/index.js';", 'packages/learning-foundations/src/domain/index.js': 'export {};' } },
    { name: 'number-builder-lazy-boundary', files: { 'apps/elementary/src/a.js': "import './number-builder/a.js';", 'apps/elementary/src/number-builder/a.js': 'export {};' } },
    { name: 'wu04-lazy-boundary', files: { 'apps/elementary/src/a.js': "import './factory-build/a.js';", 'apps/elementary/src/factory-build/a.js': 'export {};' } },
    { name: 'wu04-shared-lazy-boundary', files: { 'apps/elementary/src/a.js': "import './activity-shared/a.js';", 'apps/elementary/src/activity-shared/a.js': 'export {};' } },
    { name: 'positive', files: { 'apps/elementary/src/a.js': "export const load=()=>import('./factory-build/a.js');", 'apps/elementary/src/factory-build/a.js': "import '../activity-shared/a.js';", 'apps/elementary/src/activity-shared/a.js': 'export {};' } },
    { name: 'foundation-public', files: { 'apps/elementary/src/factory-build/a.js': "import '../../../../packages/learning-foundations/src/adapter/factory-practice.js';", 'packages/learning-foundations/src/adapter/factory-practice.js': 'export {};' } },
    { name: 'wu05-lazy-boundary', files: { 'apps/elementary/src/a.js': "import './number-jump/a.js';", 'apps/elementary/src/number-jump/a.js': 'export {};' } },
    { name: 'wu05-shared-lazy-boundary', files: { 'apps/elementary/src/a.js': "import './adventure-shared/a.js';", 'apps/elementary/src/adventure-shared/a.js': 'export {};' } },
    { name: 'wu05-no-cross-number-jump', files: { 'apps/elementary/src/balance-it/a.js': "import '../number-jump/a.js';", 'apps/elementary/src/number-jump/a.js': 'export {};' } },
    { name: 'wu05-no-cross-old', files: { 'apps/elementary/src/number-jump/a.js': "import '../factory-build/a.js';", 'apps/elementary/src/factory-build/a.js': 'export {};' } },
    { name: 'wu05-shared-narrow', files: { 'apps/elementary/src/balance-it/a.js': "import '../activity-shared/Practice.tsx';", 'apps/elementary/src/activity-shared/Practice.tsx': 'export {};' } },
    { name: 'foundation-public', files: { 'apps/elementary/src/number-jump/a.js': "import '../../../../packages/learning-foundations/src/adapter/adventure.js';", 'packages/learning-foundations/src/adapter/adventure.js': 'export {};' } },
    { name: 'positive', files: { 'apps/elementary/src/a.js': "export const load=()=>import('./balance-it/a.js');", 'apps/elementary/src/balance-it/a.js': "import '../activity-shared/art.ts'; import '../adventure-shared/a.js';", 'apps/elementary/src/activity-shared/art.ts': 'export {};', 'apps/elementary/src/adventure-shared/a.js': 'export {};' } },
    { name: 'piece-slot-lazy-boundary', files: { 'apps/elementary/src/a.js': "import './activity-shared/PieceSlot.tsx';", 'apps/elementary/src/activity-shared/PieceSlot.tsx': 'export {};' } },
    { name: 'positive', files: { 'apps/elementary/src/number-builder/a.js': "import '../activity-shared/PieceSlot.tsx';", 'apps/elementary/src/activity-shared/PieceSlot.tsx': 'export {};' } },
    { name:'positive',files:{'apps/elementary/src/number-lab/ExpandedPlay.tsx':"import '../activity-shared/pointer.ts';",'apps/elementary/src/activity-shared/pointer.ts':'export {};'} },
    { name:'positive',files:{'apps/elementary/src/number-lab/NumberQuests.tsx':"import '../activity-shared/pointer.ts';",'apps/elementary/src/activity-shared/pointer.ts':'export {};'} },
    { name:'positive',files:{'apps/elementary/src/number-lab/NumberLabView.tsx':"import '../activity-shared/pointer.ts';",'apps/elementary/src/activity-shared/pointer.ts':'export {};'} },
    { name:'positive',files:{'apps/elementary/src/number-lab/DigitTransferBoard.tsx':"import '../activity-shared/pointer.ts';",'apps/elementary/src/activity-shared/pointer.ts':'export {};'} },
    { name:'g1-play-art-only',files:{'apps/elementary/src/number-lab/PlayChrome.tsx':"import '../activity-shared/Practice.tsx';",'apps/elementary/src/activity-shared/Practice.tsx':'export {};'} },
    { name:'positive',files:{'apps/elementary/src/number-lab/LearnPieces.tsx':"import '../activity-shared/pointer.ts';",'apps/elementary/src/activity-shared/pointer.ts':'export {};'} },
    { name:'positive',files:{'apps/elementary/src/number-lab/LearnCounters.tsx':"import '../activity-shared/pointer.ts';",'apps/elementary/src/activity-shared/pointer.ts':'export {};'} },
    { name:'g1-pointer-only',files:{'apps/elementary/src/number-lab/LearnPieces.tsx':"import '../activity-shared/Practice.tsx';",'apps/elementary/src/activity-shared/Practice.tsx':'export {};'} },
    { name:'g1-pointer-only',files:{'apps/elementary/src/number-lab/LearnCounters.tsx':"import '../activity-shared/Practice.tsx';",'apps/elementary/src/activity-shared/Practice.tsx':'export {};'} },
    { name:'g1-pointer-only',files:{'apps/elementary/src/number-lab/DigitTransferBoard.tsx':"import '../activity-shared/Practice.tsx';",'apps/elementary/src/activity-shared/Practice.tsx':'export {};'} },
    { name:'g1-pointer-only',files:{'apps/elementary/src/number-lab/NumberLabView.tsx':"import '../activity-shared/Practice.tsx';",'apps/elementary/src/activity-shared/Practice.tsx':'export {};'} },
    { name:'g1-pointer-only',files:{'apps/elementary/src/number-lab/ExpandedPlay.tsx':"import '../activity-shared/Practice.tsx';",'apps/elementary/src/activity-shared/Practice.tsx':'export {};'} },
    { name:'wu04-shared-lazy-boundary',files:{'apps/elementary/src/number-lab/Other.tsx':"import '../activity-shared/pointer.ts';",'apps/elementary/src/activity-shared/pointer.ts':'export {};'} },
    { name: 'g1-number-lab-lazy-boundary', files: { 'apps/elementary/src/a.js': "import './number-lab/a.js';", 'apps/elementary/src/number-lab/a.js': 'export {};'} },
    { name: 'g1-ordinary-codec-lazy', files: { 'packages/learner-data/src/a.ts': "import './session-only-codec.ts';", 'packages/learner-data/src/session-only-codec.ts': 'export {};'} },
    { name: 'g1-ordinary-codec-lazy', files: { 'apps/elementary/src/a.ts': "import '../../../packages/learner-data/src/session-only-codec.ts';", 'packages/learner-data/src/session-only-codec.ts': 'export {};'} },
    { name: 'positive', files: { 'packages/learner-data/src/a.ts': "export const load=()=>import('./session-only-codec.ts');", 'packages/learner-data/src/session-only-codec.ts': 'export {};'} },
    { name: 'no-tools-in-client', files: { 'apps/a/src/a.js': "import '../../../tools/context/a.js';", 'tools/context/a.js': 'export {};' } }
];
for (const f of fixtures) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'crx-arch-'));
    try {
        for (const [p, text] of Object.entries(f.files)) {
            const dest = path.join(tmp, p);
            fs.mkdirSync(path.dirname(dest), { recursive: true });
            fs.writeFileSync(dest, text);
        }
        const result = run(tmp, Object.keys(f.files));
        if (f.name === 'positive') {
            if (result.status !== 0 || result.violations.some(v => v.rule.severity === 'error'))
                throw new Error(JSON.stringify(result));
        }
        else if (!result.violations.some(v => v.rule.name === f.name && v.rule.severity === 'error') || result.status !== 0)
            throw new Error(`Negative fixture failed: ${f.name} ${JSON.stringify(result)}`);
    }
    finally {
        fs.rmSync(tmp, { recursive: true, force: true });
    }
}
console.log(`Architecture: actual graph + ${fixtures.length} fixtures passed`);
