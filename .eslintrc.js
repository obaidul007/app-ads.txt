// eslint-config-expo bundles the React Native, TypeScript and import rules
// used across the Expo ecosystem. Kept intentionally light — the plan favours
// a small, readable codebase over heavy lint configuration.
module.exports = {
  root: true,
  extends: ['expo'],
  ignorePatterns: ['/dist', '/node_modules', '/.expo'],
};
