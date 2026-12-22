// Runs before first paint, doing three things that must happen before the browser
// draws anything:
//
//   1. Resolve the stored theme onto <html>, so a visitor who chose light never
//      sees a dark frame first (and vice versa).
//   2. Mark that JavaScript is running. Scroll-reveal starts hidden and is
//      revealed by script, so without this marker a visitor with JavaScript off
//      would be left staring at a page of invisible sections.
//   3. Decide whether the opening animation plays: once per visit, and never
//      for someone following a link straight to a section.
//
// CommonJS on purpose: next.config.js requires this same string to derive the
// Content-Security-Policy hash that allows it. Sharing one source is what keeps
// the policy from silently drifting out of step with the script it permits —
// see the guard in src/__tests__/themeScript.test.ts.
//
// Kept deliberately tiny and total: any failure (disabled storage, a private
// window, a hostile extension) falls through to the light default in globals.css
// rather than throwing before the page renders.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var c=document.documentElement.classList;c.toggle('dark',d);c.toggle('light',!d);}catch(e){}try{document.documentElement.classList.add('js');}catch(e){}try{var s=sessionStorage;if(location.hash||s.getItem('intro')){document.documentElement.classList.add('intro-done');}s.setItem('intro','1');}catch(e){}})();`;

module.exports = { THEME_SCRIPT };
