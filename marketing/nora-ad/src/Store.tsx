import React from 'react';

// A fictional demo store rendered as real HTML. fix[i] is 0..1 crossfade from "leaky" to "sealed".
// checkout: 0..1 how much the checkout screen covers the page.
export const Store: React.FC<{fix: number[]; checkout: number}> = ({fix, checkout}) => {
  const [f1, f2, f3, f4] = fix;
  const ink = '#1b1a17';
  const font = 'Manrope, sans-serif';
  const navItems = ['Home', 'About', 'Our Story', 'Blog', 'Journal', 'Shop', 'Wholesale', 'Events', 'Gallery', 'FAQ', 'Contact'];
  return (
    <div style={{position: 'absolute', inset: 0, background: '#fff', fontFamily: font, color: ink, overflow: 'hidden'}}>
      {/* nav */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 84, borderBottom: '1px solid #eee'}}>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 14, padding: '0 30px', opacity: 1 - f2}}>
          <b style={{fontSize: 28, fontWeight: 800, marginRight: 'auto', letterSpacing: '-0.02em'}}>Ember&amp;Oak</b>
          {navItems.map((n) => <span key={n} style={{fontSize: 14, fontWeight: 600, color: '#5a564e', whiteSpace: 'nowrap'}}>{n}</span>)}
        </div>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 34, padding: '0 30px', opacity: f2, background: '#fff'}}>
          <b style={{fontSize: 28, fontWeight: 800, marginRight: 'auto', letterSpacing: '-0.02em'}}>Ember&amp;Oak</b>
          {['Shop', 'Subscribe', 'Help'].map((n) => <span key={n} style={{fontSize: 22, fontWeight: 700}}>{n}</span>)}
          <span style={{width: 48, height: 48, borderRadius: 24, background: ink}} />
        </div>
      </div>
      {/* hero */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 84, height: 310}}>
        <div style={{position: 'absolute', inset: 0, background: '#f3efe8', padding: '64px 44px', opacity: 1 - f1}}>
          <div style={{fontSize: 56, fontWeight: 700, letterSpacing: '-0.02em'}}>Welcome to our website</div>
          <div style={{fontSize: 23, color: '#6b675e', marginTop: 16, maxWidth: 680, lineHeight: 1.4}}>We are passionate people who love what we do and bring quality to everything.</div>
        </div>
        <div style={{position: 'absolute', inset: 0, background: '#1f2a26', color: '#fff', padding: '50px 44px', opacity: f1}}>
          <div style={{fontSize: 52, fontWeight: 800, lineHeight: 1.05, maxWidth: 580, letterSpacing: '-0.02em'}}>Fresh-roasted coffee at your door every Friday.</div>
          <div style={{display: 'inline-block', marginTop: 26, background: '#2dd4bf', color: '#08211d', fontSize: 24, fontWeight: 800, padding: '16px 32px', borderRadius: 40}}>Shop beans →</div>
          <div style={{position: 'absolute', right: 50, top: 48, width: 200, height: 214, borderRadius: 24, background: 'linear-gradient(160deg,#d4b48a,#a9845a)'}}>
            <div style={{position: 'absolute', left: 38, right: 38, top: 74, height: 70, borderRadius: 12, background: '#f3efe8'}} />
          </div>
        </div>
      </div>
      {/* products */}
      <div style={{position: 'absolute', left: 44, right: 44, top: 430, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 22}}>
        {[['House Blend', '$16', '#d9c2a0'], ['Ethiopia Guji', '$19', '#c9a882'], ['Decaf Night', '$17', '#b89670']].map(([n, p, c]) => (
          <div key={n} style={{borderRadius: 18, background: '#f3efe8', height: 268, padding: 16, position: 'relative'}}>
            <div style={{height: 140, borderRadius: 12, background: `linear-gradient(150deg,${c},#8e6d4a)`}} />
            <div style={{fontSize: 21, fontWeight: 700, marginTop: 14}}>{n}</div>
            <div style={{fontSize: 16, color: '#8a857a', marginTop: 6, opacity: 1 - f3}}>View details</div>
            <div style={{position: 'absolute', left: 16, bottom: 18, fontSize: 26, fontWeight: 800, opacity: f3}}>{p}</div>
            <div style={{position: 'absolute', right: 14, bottom: 14, background: ink, color: '#fff', fontSize: 16, fontWeight: 700, padding: '10px 16px', borderRadius: 22, opacity: f3}}>Add</div>
          </div>
        ))}
      </div>
      {/* checkout */}
      <div style={{position: 'absolute', inset: 0, background: '#fff', padding: '60px 80px', opacity: checkout}}>
        <div style={{position: 'absolute', inset: '60px 80px', opacity: 1 - f4}}>
          <div style={{fontSize: 44, fontWeight: 800, letterSpacing: '-0.02em'}}>Create an account</div>
          {['Email address', 'Password', 'Confirm password'].map((x) => (
            <div key={x} style={{height: 68, border: '2px solid #e2ded5', borderRadius: 14, marginTop: 22, display: 'flex', alignItems: 'center', padding: '0 22px', fontSize: 21, color: '#9a958a'}}>{x}</div>
          ))}
          <div style={{height: 80, borderRadius: 40, background: ink, color: '#fff', fontSize: 26, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 28}}>Create account &amp; continue</div>
        </div>
        <div style={{position: 'absolute', inset: '60px 80px', opacity: f4}}>
          <div style={{fontSize: 44, fontWeight: 800, letterSpacing: '-0.02em'}}>Checkout</div>
          <div style={{height: 68, border: '2px solid #e2ded5', borderRadius: 14, marginTop: 22, display: 'flex', alignItems: 'center', padding: '0 22px', fontSize: 21, color: '#9a958a'}}>Email for your receipt</div>
          <div style={{height: 86, borderRadius: 44, background: '#2dd4bf', color: '#08211d', fontSize: 30, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 28}}>Pay $16 — one tap</div>
          <div style={{fontSize: 19, color: '#8a857a', marginTop: 18, textAlign: 'center'}}>Save an account after you pay (optional)</div>
        </div>
      </div>
    </div>
  );
};

// Browser window chrome around children.
export const BrowserFrame: React.FC<{w: number; h: number; url: string; children: React.ReactNode; dark?: boolean}> = ({w, h, url, children, dark}) => (
  <div style={{width: w, height: h, borderRadius: 26, overflow: 'hidden', background: '#fff', boxShadow: '0 60px 120px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.08)', position: 'relative'}}>
    <div style={{height: 56, background: dark ? '#1c2724' : '#ecebe7', display: 'flex', alignItems: 'center', gap: 11, padding: '0 22px'}}>
      {['#ff5f57', '#febc2e', '#28c840'].map((c) => <span key={c} style={{width: 15, height: 15, borderRadius: 8, background: c}} />)}
      <div style={{marginLeft: 18, flex: 1, height: 32, borderRadius: 16, background: dark ? '#2a3733' : '#fff', color: dark ? '#9bb0a6' : '#6b675e', fontSize: 17, fontWeight: 600, display: 'flex', alignItems: 'center', padding: '0 16px', fontFamily: 'Manrope, sans-serif'}}>{url}</div>
    </div>
    <div style={{position: 'absolute', top: 56, left: 0, right: 0, bottom: 0, overflow: 'hidden'}}>{children}</div>
  </div>
);
