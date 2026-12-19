// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // R3F-властивості JSX (attach, args, intensity, position...) react-плагін не знає
    files: ['src/components/Body3D.tsx'],
    rules: { 'react/no-unknown-property': 'off' },
  },
]);
