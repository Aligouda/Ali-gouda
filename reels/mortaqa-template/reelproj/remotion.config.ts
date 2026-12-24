import {existsSync} from 'node:fs';
import {Config} from '@remotion/cli/config';

// Use a browser that is already on the machine if there is one; otherwise Remotion downloads its own.
const browser = [
  process.env.REMOTION_BROWSER,
  '/opt/pw-browsers/chromium_headless_shell',
].find((p) => p && existsSync(p));
if (browser) Config.setBrowserExecutable(browser);
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
