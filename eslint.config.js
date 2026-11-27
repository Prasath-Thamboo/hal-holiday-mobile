// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
  },
  {
    // La config TS d'Expo remplace le resolver par `node` seul : on rétablit le
    // resolver TypeScript pour qu'il suive `paths` (@/…) et les `.d.ts`
    // (ex. components/place-map.d.ts, module à variantes .native/.web).
    settings: {
      'import/resolver': {
        typescript: true,
        node: true,
      },
    },
  },
]);
