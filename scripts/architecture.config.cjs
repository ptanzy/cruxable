module.exports = {
    forbidden: [
        { name: 'no-cycles', severity: 'error', from: {}, to: { circular: true } },
        { name: 'resolved-imports', severity: 'error', from: {}, to: { couldNotResolve: true } },
        { name: 'shared-no-app', severity: 'error', from: { path: '^packages/' }, to: { path: '^apps/' } },
        { name: 'no-private-ui', severity: 'error', from: { path: '^(apps/|packages/(?!ui/))' }, to: { path: '^packages/ui/src/(?!index\\.tsx$|tokens\\.css$)' } },
        { name: 'no-tools-in-client', severity: 'error', from: { path: '^(apps/|packages/)' }, to: { path: '^(tools/|scripts/|tests/|node_modules/(?:yauzl|yazl|dependency-cruiser|@playwright|vitest)(?:/|$))' } },
        { name: 'domain-pure', severity: 'error', from: { path: '(?:^packages/[^/]*domain[^/]*/|/domain/)' }, to: { path: '^(apps/|packages/ui/|node_modules/(?:react|react-dom|axios|dexie)(?:/|$))|/(?:ui|storage|network|persistence)/' } },
        { name: 'foundation-pure', severity: 'error', from: { path: '^packages/learning-foundations/src/' }, to: { path: '^(?:apps/|packages/(?!learning-foundations/)|node_modules/|(?:node:)|(?:fs|http|https|net|path|crypto|child_process)$)|(?:^|/)(?:storage|network|persistence|wallet|progression|assessment|grades?)(?:/|\\.)' } },
        { name: 'domain-no-adapter', severity: 'error', from: { path: '^packages/learning-foundations/src/domain/' }, to: { path: '^packages/learning-foundations/src/(?:adapter|content|runtime)/' } },
        { name: 'runtime-generic', severity: 'error', from: { path: '^packages/learning-foundations/src/runtime/' }, to: { path: '^packages/learning-foundations/src/(?:adapter|content|domain)/' } },
        { name: 'content-no-math', severity: 'error', from: { path: '^packages/learning-foundations/src/content/' }, to: { path: '^packages/learning-foundations/src/(?:adapter|domain)/' } },
        { name: 'foundation-public', severity: 'error', from: { path: '^(?:apps/|packages/(?!learning-foundations/)|tests/)' }, to: { path: '^packages/learning-foundations/src/(?!domain/index\\.ts$|domain/number-groups\\.ts$|domain/ten-frame\\.ts$|adapter/(?:factory-build|factory-break|make-ten)\\.ts$|content/index\\.ts$|runtime/index\\.ts$|adapter/index\\.ts$)' } },
        { name: 'number-builder-lazy-boundary', severity: 'error', from: { path: '^apps/elementary/src/(?!number-builder/)' }, to: { path: '^apps/elementary/src/number-builder/', dynamic: false } },
        { name: 'wu04-lazy-boundary', severity: 'error', from: { path: '^apps/elementary/src/(?!(?:factory-build|factory-break|make-ten)/)' }, to: { path: '^apps/elementary/src/(?:factory-build|factory-break|make-ten)/', dynamic: false } },
        { name: 'wu04-shared-lazy-boundary', severity: 'error', from: { path: '^apps/elementary/src/(?!(?:factory-build|factory-break|make-ten|activity-shared)/)' }, to: { path: '^apps/elementary/src/activity-shared/' } },
        { name: 'no-eager-wu02-shell', severity: 'error', from: { path: '^apps/(?!elementary/src/(?:number-builder|factory-build|factory-break|make-ten|activity-shared)/)' }, to: { path: '^packages/learning-foundations/' } }
    ], options: { doNotFollow: { path: 'node_modules' }, tsPreCompilationDeps: true, enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'default', 'node', 'browser'], extensions: ['.ts', '.tsx', '.js', '.mjs', '.json', '.css'] } }
};
