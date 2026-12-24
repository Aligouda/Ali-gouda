import {existsSync} from 'node:fs';
import {Config} from '@remotion/cli/config';

// Use an installed headless shell when there is one. Otherwise Remotion downloads its own.
const browser = [process.env.REMOTION_BROWSER, '/opt/pw-browsers/chromium_headless_shell'].find((p) => p && existsSync(p));
if (browser) Config.setBrowserExecutable(browser);
Config.setVideoImageFormat('jpeg');
Config.setColorSpace('bt709');
Config.setOverwriteOutput(true);
