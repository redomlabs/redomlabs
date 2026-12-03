import React from 'react';
import {AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio, Video} from '@remotion/media';
import {COPY, Lang} from './copy';
import {BrowserFrame, Store} from './Store';
import logoPaths from './logo-paths.json';

const TEAL = '#2dd4bf';
const RED = '#ff3b4a';
const BG = '#07110f';
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const iv = (f: number, a: number, b: number, from: number, to: number, easing = OUT) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});
const rnd = (i: number, k = 0) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export type AdProps = {lang: Lang};

// ---------- shared pieces
const useT = (lang: Lang) => COPY[lang];
const fontFor = (lang: Lang) => (lang === 'ar' ? 'Tajawal, Manrope, sans-serif' : 'Manrope, sans-serif');

const Slam: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const f = useCurrentFrame();
  const p = iv(f, at, at + 8, 0, 1, Easing.out(Easing.cubic));
  return (
    <div style={{...style, opacity: iv(f, at, at + 3, 0, 1), scale: String(1.9 - 0.9 * p), filter: `blur(${(1 - p) * 26}px)`}}>
      {children}
    </div>
  );
};

const Words: React.FC<{at: number; text: string; style?: React.CSSProperties; color?: string; lang: Lang}> = ({at, text, style, color, lang}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  return (
    <div style={{...style, direction: lang === 'ar' ? 'rtl' : 'ltr'}}>
      {words.map((w, i) => {
        const s = at + i * 3;
        return (
          <span key={i} style={{display: 'inline-block', marginInlineEnd: '0.24em', color, opacity: iv(f, s, s + 6, 0, 1), translate: `0 ${iv(f, s, s + 12, 70, 0)}px`, filter: `blur(${iv(f, s, s + 9, 14, 0)}px)`}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Nora: React.FC<{src: string; height: number; style?: React.CSSProperties; enter: number; from?: 'left' | 'right' | 'bottom'}> = ({src, height, style, enter, from = 'bottom'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - enter, fps, config: {damping: 200, mass: 0.9}});
  const dx = from === 'left' ? -260 : from === 'right' ? 260 : 0;
  const dy = from === 'bottom' ? 220 : 0;
  return (
    <Img
      src={staticFile(`nora/${src}.png`)}
      style={{
        position: 'absolute',
        height,
        ...style,
        opacity: p,
        translate: `${dx * (1 - p)}px ${dy * (1 - p) + Math.sin(f / 22) * 4}px`,
        scale: String(1 + 0.012 * Math.sin(f / 30)),
        filter: 'drop-shadow(0 0 2px rgba(45,212,191,.55)) drop-shadow(0 30px 60px rgba(0,0,0,.6))',
      }}
    />
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: 0.16}}>
      <svg width="1080" height="1920">
        <filter id="g">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 12} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};

const Background: React.FC<{tint?: string}> = ({tint = '45,212,191'}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: BG}}>
      <AbsoluteFill style={{background: `radial-gradient(900px 900px at ${540 + Math.sin(f / 50) * 220}px ${700 + Math.cos(f / 60) * 260}px, rgba(${tint},.20), transparent 70%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(700px 700px at ${300 + Math.cos(f / 40) * 200}px 1500px, rgba(${tint},.10), transparent 70%)`}} />
      <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)', backgroundSize: '90px 90px', backgroundPosition: `0 ${(f * 1.5) % 90}px`}} />
    </AbsoluteFill>
  );
};

// whip-pan in/out at scene edges
const Whip: React.FC<{dur: number; children: React.ReactNode; inDir?: number}> = ({dur, children, inDir = 1}) => {
  const f = useCurrentFrame();
  const inP = iv(f, 0, 9, 1, 0, Easing.out(Easing.cubic));
  const outP = iv(f, dur - 8, dur, 0, 1, Easing.in(Easing.cubic));
  const x = inP * 1080 * inDir - outP * 1080 * inDir;
  const blur = (inP + outP) * 40;
  return <AbsoluteFill style={{translate: `${x}px 0`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined}}>{children}</AbsoluteFill>;
};

const Flare: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const o = iv(f, at - 6, at, 0, 1, Easing.linear) * iv(f, at, at + 14, 1, 0, Easing.linear);
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity: o}}>
      <AbsoluteFill style={{background: `radial-gradient(600px 1400px at ${iv(f, at - 6, at + 14, 1300, -200, Easing.linear)}px 900px, rgba(255,170,90,.75), transparent 70%)`}} />
      <AbsoluteFill style={{background: 'radial-gradient(500px 900px at 540px 960px, rgba(45,212,191,.35), transparent 70%)'}} />
    </AbsoluteFill>
  );
};

const Shake: React.FC<{hits: number[]; children: React.ReactNode}> = ({hits, children}) => {
  const f = useCurrentFrame();
  let x = 0, y = 0;
  for (const h of hits) {
    const d = f - h;
    if (d >= 0 && d < 14) {
      const a = 16 * Math.exp(-d / 4);
      x += Math.sin(d * 2.7) * a;
      y += Math.cos(d * 3.3) * a;
    }
  }
  return <AbsoluteFill style={{translate: `${x}px ${y}px`}}>{children}</AbsoluteFill>;
};

const Tag: React.FC<{lang: Lang; text: string}> = ({lang, text}) => (
  <div style={{position: 'absolute', top: 96, left: 70, right: 70, textAlign: lang === 'ar' ? 'right' : 'left', fontFamily: lang === 'ar' ? 'Tajawal' : 'JetBrains Mono, monospace', fontWeight: 700, fontSize: lang === 'ar' ? 30 : 24, letterSpacing: lang === 'ar' ? 0 : '0.16em', color: 'rgba(238,245,240,.55)'}}>{text}</div>
);

// ---------- scenes
const S1Hook: React.FC<{lang: Lang}> = ({lang}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = useT(lang);
  const push = spring({frame: f, fps, config: {damping: 30, mass: 1.2}});
  const red = iv(f, 44, 46, 0, 1, Easing.linear) * iv(f, 46, 70, 1, 0.35);
  const align = lang === 'ar' ? 'right' : 'left';
  return (
    <AbsoluteFill>
      <Background />
      <Img src={staticFile('nora/face-front.png')} style={{position: 'absolute', height: 1520, left: '50%', bottom: -40, translate: '-50% 0', scale: String(1.4 - 0.4 * push + f * 0.0007), opacity: iv(f, 0, 6, 0, 1), filter: `drop-shadow(0 0 3px rgba(45,212,191,.6)) saturate(${1 - red * 0.6}) brightness(${1 - red * 0.25})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(7,17,15,.92) 0%, rgba(7,17,15,.35) 34%, transparent 55%, rgba(7,17,15,.55) 100%)'}} />
      <AbsoluteFill style={{background: RED, opacity: red * 0.22, mixBlendMode: 'multiply'}} />
      <Tag lang={lang} text={t.tag} />
      <div style={{position: 'absolute', top: 170, left: 70, right: 70, textAlign: align, fontFamily: fontFor(lang), color: '#fff'}}>
        <Slam at={5} style={{fontSize: lang === 'ar' ? 150 : 158, fontWeight: 800, letterSpacing: lang === 'ar' ? 0 : '-0.04em', lineHeight: 1.1, transformOrigin: align}}>{t.h1a}</Slam>
        <Slam at={44} style={{fontSize: lang === 'ar' ? 170 : 250, fontWeight: 800, letterSpacing: lang === 'ar' ? 0 : '-0.05em', lineHeight: 1.05, color: RED, textShadow: '0 0 60px rgba(255,59,74,.55)', transformOrigin: align}}>{t.h1b}</Slam>
      </div>
    </AbsoluteFill>
  );
};

const Particles: React.FC<{x0: number; x1: number; y0: number; start: number; count: number}> = ({x0, x1, y0, start, count}) => {
  const f = useCurrentFrame();
  return (
    <>
      {new Array(count).fill(0).map((_, i) => {
        const s = start + rnd(i, 1) * 90;
        const d = (f - s) / 30;
        if (d < 0 || d > 1.6) return null;
        const x = x0 + rnd(i, 2) * (x1 - x0) + d * (rnd(i, 3) - 0.5) * 160;
        const y = y0 + 0.5 * 1400 * d * d + d * 60;
        const r = 7 + rnd(i, 4) * 9;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: r, background: RED, boxShadow: `0 0 ${r * 2}px ${RED}`, opacity: 1 - d / 1.6}} />;
      })}
    </>
  );
};

const S2Where: React.FC<{lang: Lang}> = ({lang}) => {
  const f = useCurrentFrame();
  const t = useT(lang);
  const align = lang === 'ar' ? 'right' : 'left';
  const l1 = lang === 'ar' ? `${t.s2a}${t.s2b}` : `${t.s2a} ${t.s2b}`;
  return (
    <AbsoluteFill>
      <Background tint="255,59,74" />
      <Tag lang={lang} text={t.tag} />
      <div style={{position: 'absolute', top: 170, left: 70, right: 70, textAlign: align, fontFamily: fontFor(lang), color: '#fff', fontWeight: 800}}>
        <Words lang={lang} at={6} text={l1} style={{fontSize: 92, lineHeight: 1.15, letterSpacing: lang === 'ar' ? 0 : '-0.03em'}} />
        <Slam at={20} style={{fontSize: lang === 'ar' ? 160 : 210, lineHeight: 1.1, color: RED, letterSpacing: lang === 'ar' ? 0 : '-0.05em', transformOrigin: align, textShadow: '0 0 50px rgba(255,59,74,.5)'}}>{t.s2c}</Slam>
      </div>
      <div style={{position: 'absolute', left: 250, top: 690, perspective: 1600}}>
        <div style={{rotate: `y ${-18 + f * 0.04}deg`, transformStyle: 'preserve-3d', scale: '0.86', transformOrigin: 'left top', translate: `0 ${Math.sin(f / 18) * 10 + iv(f, 0, 20, 160, 0)}px`, opacity: iv(f, 0, 12, 0, 1)}}>
          <BrowserFrame w={920} h={776} url="emberandoak-demo.store">
            <Store fix={[0, 0, 0, 0]} checkout={0} />
          </BrowserFrame>
        </div>
      </div>
      <Particles x0={330} x1={1000} y0={1330} start={18} count={70} />
      <Nora src="profile-l" height={1080} enter={4} from="left" style={{left: -170, bottom: -40}} />
    </AbsoluteFill>
  );
};

const LEAK_TARGET = [
  {x: 0, y: 84, w: 920, h: 310},
  {x: 170, y: 0, w: 750, h: 84},
  {x: 30, y: 420, w: 860, h: 290},
  {x: 60, y: 40, w: 800, h: 420},
];

const S3Leaks: React.FC<{lang: Lang}> = ({lang}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = useT(lang);
  const k = Math.min(3, Math.floor(f / 90));
  const lf = f - k * 90;
  const fixP = (i: number) => iv(f, i * 90 + 46, i * 90 + 52, 0, 1, Easing.linear);
  const fix = [0, 1, 2, 3].map(fixP);
  const checkout = iv(f, 270, 282, 0, 1, Easing.inOut(Easing.cubic));
  const sealed = lf >= 46;
  const tg = LEAK_TARGET[k];
  const zoom = iv(lf, 0, 22, 1, 1.1) - iv(lf, 72, 90, 0, 0.1);
  const glitch = lf >= 44 && lf < 52;
  const gx = glitch ? (rnd(f, 5) - 0.5) * 50 : 0;
  const align = lang === 'ar' ? 'right' : 'left';
  const leak = t.leaks[k];
  const count = [3, 5, 7, 9, 11][k + (sealed ? 1 : 0)];
  const bump = spring({frame: lf - 46, fps, config: {damping: 12}});
  const noraLeft = k % 2 === 0;
  const scanY = tg.y + ((lf * 14) % tg.h);
  return (
    <AbsoluteFill>
      <Background tint={sealed ? '45,212,191' : '255,59,74'} />
      <Tag lang={lang} text={t.tag} />
      {/* headline */}
      <div style={{position: 'absolute', top: 160, left: 70, right: 70, textAlign: align, fontFamily: fontFor(lang)}}>
        <div style={{display: 'inline-block', background: sealed ? TEAL : RED, color: sealed ? '#062420' : '#fff', fontFamily: lang === 'ar' ? 'Tajawal' : 'JetBrains Mono, monospace', fontWeight: 800, fontSize: lang === 'ar' ? 34 : 28, letterSpacing: lang === 'ar' ? 0 : '0.12em', padding: '10px 18px', borderRadius: 10, scale: String(iv(lf, 2, 10, 0.6, 1)), opacity: iv(lf, 2, 6, 0, 1)}}>
          {sealed ? `${leak.tag} · ${t.sealed} ✓` : leak.tag}
        </div>
        <Sequence from={k * 90} durationInFrames={90} layout="none">
          <div key={sealed ? 'fix' : 'bad'} style={{marginTop: 22}}>
            <Words lang={lang} at={sealed ? 47 : 8} text={sealed ? leak.fix : leak.bad} color={sealed ? TEAL : '#fff'} style={{fontSize: lang === 'ar' ? 78 : 80, fontWeight: 800, lineHeight: 1.12, letterSpacing: lang === 'ar' ? 0 : '-0.03em'}} />
          </div>
        </Sequence>
      </div>
      {/* browser with camera zoom */}
      <div style={{position: 'absolute', left: 103, top: 500, width: 874, height: 737}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 920, height: 776, scale: String(0.95 * zoom), transformOrigin: `${tg.x + tg.w / 2}px ${56 + tg.y + tg.h / 2}px`, translate: `${gx}px 0`, filter: glitch ? `hue-rotate(${rnd(f, 7) * 90}deg) contrast(1.3)` : undefined}}>
          <BrowserFrame w={920} h={776} url="emberandoak-demo.store">
            <Store fix={fix} checkout={checkout} />
            <div style={{position: 'absolute', left: tg.x + 6, top: tg.y + 6, width: tg.w - 12, height: tg.h - 12, border: `6px solid ${sealed ? TEAL : RED}`, borderRadius: 16, opacity: iv(lf, 8, 14, 0, 1) * iv(lf, 74, 84, 1, 0), boxShadow: `0 0 40px ${sealed ? TEAL : RED}`}} />
            {!sealed && lf > 8 ? <div style={{position: 'absolute', left: tg.x, top: scanY, width: tg.w, height: 4, background: RED, boxShadow: `0 0 24px ${RED}`, opacity: 0.8}} /> : null}
          </BrowserFrame>
        </div>
        {glitch ? (
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(transparent ${rnd(f, 8) * 80}%, rgba(45,212,191,.5) ${rnd(f, 8) * 80}%, rgba(45,212,191,.5) ${rnd(f, 8) * 80 + 6}%, transparent ${rnd(f, 8) * 80 + 6}%)`, mixBlendMode: 'screen'}} />
        ) : null}
      </div>
      {/* counter opposite Nora */}
      <div style={{position: 'absolute', top: 1330, [noraLeft ? 'right' : 'left']: 80, textAlign: noraLeft ? 'right' : 'left', fontFamily: fontFor(lang), direction: 'ltr'}}>
        <div style={{fontSize: 230, fontWeight: 800, lineHeight: 1, color: count > 3 ? TEAL : RED, scale: String(sealed ? 1 + 0.25 * (1 - bump) : 1), transformOrigin: noraLeft ? 'right' : 'left', textShadow: `0 0 50px ${count > 3 ? 'rgba(45,212,191,.45)' : 'rgba(255,59,74,.45)'}`, fontVariantNumeric: 'tabular-nums'}}>{count}</div>
        <div style={{fontFamily: lang === 'ar' ? 'Tajawal' : 'JetBrains Mono, monospace', fontSize: lang === 'ar' ? 32 : 22, fontWeight: 700, color: 'rgba(238,245,240,.65)', letterSpacing: lang === 'ar' ? 0 : '0.1em', marginTop: 8}}>{t.buyers}</div>
        <div style={{fontFamily: lang === 'ar' ? 'Tajawal' : 'JetBrains Mono, monospace', fontSize: lang === 'ar' ? 26 : 18, color: 'rgba(238,245,240,.35)', marginTop: 10}}>{t.note}</div>
      </div>
      <Sequence from={k * 90} durationInFrames={90} layout="none">
        <Nora src={noraLeft ? 'face-l34' : 'face-r34'} height={800} enter={0} from={noraLeft ? 'left' : 'right'} style={noraLeft ? {left: -90, bottom: -60} : {right: -90, bottom: -60}} />
      </Sequence>
    </AbsoluteFill>
  );
};

const S4Proof: React.FC<{lang: Lang}> = ({lang}) => {
  const f = useCurrentFrame();
  const t = useT(lang);
  const align = lang === 'ar' ? 'right' : 'left';
  return (
    <AbsoluteFill>
      <Background />
      <Tag lang={lang} text={t.tag} />
      <div style={{position: 'absolute', top: 160, left: 70, right: 70, textAlign: align, fontFamily: fontFor(lang), fontWeight: 800}}>
        <Words lang={lang} at={4} text={t.s4a} color="rgba(238,245,240,.7)" style={{fontSize: 84, lineHeight: 1.15}} />
        <Slam at={16} style={{fontSize: lang === 'ar' ? 112 : 132, color: TEAL, lineHeight: 1.1, letterSpacing: lang === 'ar' ? 0 : '-0.04em', transformOrigin: align, textShadow: '0 0 50px rgba(45,212,191,.4)'}}>{t.s4b}</Slam>
      </div>
      <div style={{position: 'absolute', left: 40, top: 540, perspective: 1800}}>
        <div style={{rotate: `y ${14 - f * 0.05}deg`, transformOrigin: 'left center', translate: `${iv(f, 0, 24, -300, 0)}px ${Math.sin(f / 25) * 8}px`, opacity: iv(f, 0, 14, 0, 1)}}>
          <BrowserFrame w={1000} h={681} url="redomlabs.com" dark>
            <Video src={staticFile(`site/${lang}-desk.mp4`)} muted style={{width: 1000, height: 625, objectFit: 'cover'}} />
          </BrowserFrame>
        </div>
      </div>
      <div style={{position: 'absolute', left: 690, top: 900, perspective: 1600}}>
        <div style={{rotate: `y ${-16 + f * 0.04}deg`, translate: `${iv(f, 10, 34, 400, 0)}px ${Math.cos(f / 22) * 10}px`, opacity: iv(f, 10, 22, 0, 1), width: 340, height: 728, borderRadius: 56, background: '#0b0b0b', padding: 12, boxShadow: '0 60px 120px rgba(0,0,0,.6), 0 0 0 2px rgba(255,255,255,.1)'}}>
          <div style={{width: 316, height: 704, borderRadius: 46, overflow: 'hidden', background: '#fff'}}>
            <Video src={staticFile(`site/${lang}-mob.mp4`)} muted style={{width: 316, height: 684, objectFit: 'cover'}} />
          </div>
        </div>
      </div>
      <Nora src="body-front" height={1080} enter={20} from="left" style={{left: -10, bottom: -60}} />
      <div style={{position: 'absolute', right: 70, top: 1660, fontFamily: lang === 'ar' ? 'Tajawal' : 'JetBrains Mono, monospace', fontSize: lang === 'ar' ? 34 : 24, fontWeight: 700, letterSpacing: lang === 'ar' ? 0 : '0.08em', color: 'rgba(238,245,240,.7)', opacity: iv(f, 40, 56, 0, 1)}}>{t.s4c}</div>
    </AbsoluteFill>
  );
};

const Logo: React.FC<{at: number; width: number}> = ({at, width}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const groups = (logoPaths as {id: string; d: string; transform: string}[]).filter((p) => p.id !== 'signature');
  return (
    <svg viewBox="0 0 1170 190" width={width} style={{overflow: 'visible'}}>
      {groups.map((p, i) => {
        const s = spring({frame: f - at - i * 6, fps, config: {damping: 14, mass: 0.7}});
        return (
          <g key={p.id} style={{opacity: Math.min(1, s * 1.5), translate: `0 ${(1 - s) * -160}px`, filter: s < 0.98 ? `blur(${(1 - s) * 10}px)` : undefined}}>
            <path d={p.d} transform={p.transform} fillRule="evenodd" fill={i < 2 ? TEAL : '#eef5f0'} />
          </g>
        );
      })}
    </svg>
  );
};

const S5Cta: React.FC<{lang: Lang}> = ({lang}) => {
  const f = useCurrentFrame();
  const t = useT(lang);
  const pulse = f > 95 ? 1 + 0.04 * Math.max(0, Math.sin(((f - 95) / 15) * Math.PI)) : 1;
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{background: '#fff', opacity: iv(f, 0, 12, 0.9, 0, Easing.out(Easing.quad))}} />
      <div style={{position: 'absolute', top: 230, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}><Logo at={12} width={760} /></div>
      <div style={{position: 'absolute', top: 500, left: 60, right: 60, textAlign: 'center', fontFamily: fontFor(lang), fontWeight: 800, color: '#fff'}}>
        <Words lang={lang} at={42} text={t.ctaA} style={{fontSize: lang === 'ar' ? 112 : 118, lineHeight: 1.1, letterSpacing: lang === 'ar' ? 0 : '-0.04em'}} />
        <Slam at={52} style={{fontSize: lang === 'ar' ? 130 : 128, lineHeight: 1.1, color: TEAL, letterSpacing: lang === 'ar' ? 0 : '-0.04em', textShadow: '0 0 60px rgba(45,212,191,.45)'}}>{t.ctaB}</Slam>
        <div style={{fontSize: lang === 'ar' ? 44 : 40, fontWeight: 600, color: 'rgba(238,245,240,.7)', marginTop: 22, opacity: iv(f, 66, 80, 0, 1), translate: `0 ${iv(f, 66, 80, 30, 0)}px`, direction: lang === 'ar' ? 'rtl' : 'ltr'}}>{t.ctaSub}</div>
      </div>
      <div style={{position: 'absolute', top: 900, left: 0, right: 0, zIndex: 2, display: 'flex', justifyContent: 'center', opacity: iv(f, 80, 92, 0, 1), translate: `0 ${iv(f, 80, 96, 60, 0)}px`}}>
        <div style={{background: TEAL, color: '#062420', fontFamily: 'Manrope', fontWeight: 800, fontSize: 58, padding: '26px 60px', borderRadius: 80, scale: String(pulse), boxShadow: `0 0 ${60 * pulse}px rgba(45,212,191,.55)`}}>{t.btn} →</div>
      </div>
      <Nora src="face-front" height={860} enter={26} from="bottom" style={{left: '50%', marginLeft: -352, bottom: -40}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, transparent 80%, rgba(7,17,15,.85) 100%)'}} />
    </AbsoluteFill>
  );
};

// ---------- master timeline (30 fps, 120 BPM => 15 frames per beat)
export const SCENES = [
  {from: 0, dur: 90},
  {from: 90, dur: 120},
  {from: 210, dur: 360},
  {from: 570, dur: 210},
  {from: 780, dur: 180},
];
export const TOTAL = 960;

export const Ad: React.FC<AdProps> = ({lang}) => {
  return (
    <AbsoluteFill style={{background: BG, fontFamily: fontFor(lang)}}>
      <Shake hits={[5, 44, 90, 210, 256, 346, 436, 526, 570, 780]}>
        <Sequence from={0} durationInFrames={90} name="Hook"><Whip dur={90}><S1Hook lang={lang} /></Whip></Sequence>
        <Sequence from={90} durationInFrames={120} name="Where"><Whip dur={120}><S2Where lang={lang} /></Whip></Sequence>
        <Sequence from={210} durationInFrames={360} name="Leaks"><Whip dur={360}><S3Leaks lang={lang} /></Whip></Sequence>
        <Sequence from={570} durationInFrames={210} name="Proof"><Whip dur={210}><S4Proof lang={lang} /></Whip></Sequence>
        <Sequence from={780} durationInFrames={180} name="CTA"><S5Cta lang={lang} /></Sequence>
      </Shake>
      <Flare at={90} />
      <Flare at={210} />
      <Flare at={570} />
      <Flare at={780} />
      <Grain />
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%)'}} />
      <Audio src={staticFile('soundtrack.wav')} />
    </AbsoluteFill>
  );
};
