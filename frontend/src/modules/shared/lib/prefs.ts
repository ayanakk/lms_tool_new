// Two choices remembered in the browser: dark mode and the narrow sidebar. Both are attributes on <html>.

// Runs in <head> before the first paint, so the page never flashes in the wrong theme.
export const prefsScript = `(function(){try{var d=document.documentElement;
if(localStorage.getItem("theme")==="dark")d.setAttribute("data-theme","dark");
if(localStorage.getItem("sidebar")==="collapsed")d.setAttribute("data-sidebar","collapsed")}catch(e){}})()`;

// Switches one of the two on or off.
export function togglePref(name: "theme" | "sidebar", on: "dark" | "collapsed") {
  const root = document.documentElement;
  const value = root.getAttribute(`data-${name}`) === on ? "" : on;
  if (value) root.setAttribute(`data-${name}`, value);
  else root.removeAttribute(`data-${name}`);
  try {
    localStorage.setItem(name, value);
  } catch {
    // Storage can be blocked. The choice then lasts until the page is reloaded.
  }
}
