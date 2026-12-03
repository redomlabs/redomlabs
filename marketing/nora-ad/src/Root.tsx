import React from 'react';
import {Composition, continueRender, delayRender, staticFile} from 'remotion';
import {Ad, TOTAL} from './Ad';

const FONTS: [string, string, string][] = [
  ['Manrope', 'manrope-latin-500-normal.woff2', '500'],
  ['Manrope', 'manrope-latin-700-normal.woff2', '700'],
  ['Manrope', 'manrope-latin-800-normal.woff2', '800'],
  ['Tajawal', 'tajawal-arabic-400-normal.woff2', '400'],
  ['Tajawal', 'tajawal-arabic-700-normal.woff2', '700'],
  ['Tajawal', 'tajawal-arabic-800-normal.woff2', '800'],
];
if (typeof document !== 'undefined') {
  const handle = delayRender('fonts');
  Promise.all(FONTS.map(([fam, file, w]) => {
    const ff = new FontFace(fam, `url(${staticFile('fonts/' + file)})`, {weight: w});
    return ff.load().then((x) => document.fonts.add(x));
  })).then(() => continueRender(handle)).catch(() => continueRender(handle));
}

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="NoraAdEN" component={Ad} durationInFrames={TOTAL} fps={30} width={1080} height={1920} defaultProps={{lang: 'en' as const}} />
    <Composition id="NoraAdAR" component={Ad} durationInFrames={TOTAL} fps={30} width={1080} height={1920} defaultProps={{lang: 'ar' as const}} />
  </>
);
