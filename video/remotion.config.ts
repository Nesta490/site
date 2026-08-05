// See all configuration options: https://remotion.dev/docs/config
// Each option also is available as a CLI flag: https://remotion.dev/docs/cli

// Note: When using the Node.JS APIs, the config file doesn't apply. Instead, pass options directly to the APIs

import { Config } from "@remotion/cli/config";
import { enableTailwind } from '@remotion/tailwind-v4';

Config.setRspack(true);

// Lets a machine without a downloadable Chrome point at one it already has:
//   REMOTION_BROWSER_EXECUTABLE=/path/to/chrome npm run render
if (process.env.REMOTION_BROWSER_EXECUTABLE) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER_EXECUTABLE);
}
// The font faces are fetched inside the page; give them room on a cold start.
Config.setDelayRenderTimeoutInMilliseconds(60000);
Config.setVideoImageFormat("jpeg");
// Per-frame grain is expensive to encode; the default CRF spends tens of
// megabytes a second describing noise.
Config.setCrf(29);
Config.setX264Preset("slow");
Config.setOverwriteOutput(true);
Config.overrideBundlerConfig(enableTailwind);
