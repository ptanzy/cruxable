module.exports = {
    forbidden: [
        { name: 'no-cycles', severity: 'error', from: {}, to: { circular: true } },
        { name: 'resolved-imports', severity: 'error', from: {}, to: { couldNotResolve: true } },
        { name: 'shared-no-app', severity: 'error', from: { path: '^packages/' }, to: { path: '^apps/' } },
        { name: 'no-private-ui', severity: 'error', from: { path: '^(apps/|packages/(?!ui/))' }, to: { path: '^packages/ui/src/(?!index\\.tsx$|tokens\\.css$)' } },
        { name: 'no-tools-in-client', severity: 'error', from: { path: '^(apps/|packages/)' }, to: { path: '^(tools/|scripts/|tests/|node_modules/(?:yauzl|yazl|dependency-cruiser|@playwright|vitest)(?:/|$))' } },
        { name: 'domain-pure', severity: 'error', from: { path: '(?:^packages/[^/]*domain[^/]*/|/domain/)' }, to: { path: '^(apps/|packages/ui/|node_modules/(?:react|react-dom|axios|dexie)(?:/|$))|/(?:ui|storage|network|persistence)/' } }
    ], options: { doNotFollow: { path: 'node_modules' }, tsPreCompilationDeps: true, enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'default', 'node', 'browser'], extensions: ['.ts', '.tsx', '.js', '.mjs', '.json', '.css'] } }
};
