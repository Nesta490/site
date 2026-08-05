import { config } from "@remotion/eslint-config-flat";

export default [
  ...config,
  {
    // The VHS layers tile a noise bitmap, which only CSS backgrounds can do.
    // src/tape/assets.ts holds the first frame back until that bitmap has
    // decoded, which is the flicker the rule exists to prevent.
    files: ["src/tape/effects.tsx"],
    rules: {
      "@remotion/no-background-image": "off",
    },
  },
];
