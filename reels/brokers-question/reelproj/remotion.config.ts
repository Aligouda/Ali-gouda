import {existsSync} from 'node:fs';
import {Config} from '@remotion/cli/config';

// First browser that exists on this machine wins. null lets Remotion download its own.
const BROWSERS = [
  '/opt/remotion-base/node_modules/.remotion/chrome-headless-shell/158.0.8127.2-remotion-v3/linux64/chrome-headless-shell-linux64/chrome-headless-shell',
  '/opt/pw-browsers/chromium_headless_shell',
];
Config.setBrowserExecutable(BROWSERS.find((p) => existsSync(p)) ?? null);
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
