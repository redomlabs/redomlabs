import {bundle} from '@remotion/bundler';import {renderStill,selectComposition} from '@remotion/renderer';import path from 'path';
const [id,out,...frames]=process.argv.slice(2);
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const browserExecutable='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';const composition=await selectComposition({serveUrl,id,inputProps:{},browserExecutable});
for(const fr of frames){await renderStill({composition,serveUrl,output:`${out}/${id}_${fr}.png`,frame:Number(fr),browserExecutable,chromiumOptions:{gl:'swangle'}});console.log('still',fr)}
