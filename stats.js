/* Visit and click counts with GoatCounter (no cookies). Shared by /, /paris/ and /frankfurt/.
   Off while CODE is empty. Only runs on the public site, and not for visitors who send
   "Do Not Track" or "Global Privacy Control". Skip your own visits: open the site once with #toggle-goatcounter */
(() => {
const CODE = "belhout";
const HOST = "belhout-data-ai.github.io";
if (!CODE || location.hostname !== HOST || navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;

const site = location.pathname.split("/")[1] || "home";           // home, paris or frankfurt
const PAGES = { "#job-agent": "job-agent", "#car-agent": "car-agent" };
const send = v => window.goatcounter && window.goatcounter.count && window.goatcounter.count(v);

/* pages: the two agent pages live behind a hash, so they are counted separately */
let last = null;
const view = () => {
  const sub = PAGES[location.hash] || "", path = "/" + (site === "home" ? "" : site + "/") + sub;
  if (path === last) return;
  send(last === null ? { path } : { path, referrer: location.origin + last });
  last = path;
};

/* clicks: a fixed list of names, never what a visitor types */
const NAMES = [
  ["a[data-cv], a[href$='.pdf']", "cv"],
  ["a[href^='mailto:'], #copyMail", "email"],
  ["a[href*='linkedin.com/in/']", "linkedin"],
  ["a[href*='github.io/carnet-de-voiture']", "car-demo-full"],
  ["a[href*='//github.com/']", "github"],
  ["#jdGo", "job-demo"], ["#carGo", "car-demo"], ["#gdBtn", "guide"],
  ["[data-run]", "notebook"]
];
const click = e => {
  if (e.type === "auxclick" && e.button !== 1) return;
  const t = e.target.closest && e.target.closest("a,button");
  if (!t) return;
  let name = (NAMES.find(([s]) => t.matches(s)) || [])[1];
  if (!name && t.matches(".proj .row")) {                         // count openings, not closings
    const p = t.closest(".proj");
    if (t.getAttribute("aria-expanded") === "false") name = "project-" + p.id;
  }
  if (name) send({ path: site + ": " + name, title: name, event: true });
};

window.goatcounter = { no_onload: true };
const s = document.createElement("script");
s.async = true;
s.src = "https://gc.zgo.at/count.js";
s.dataset.goatcounter = "https://" + CODE + ".goatcounter.com/count";
s.onload = () => {
  const start = () => { view(); addEventListener("hashchange", view); };
  if (document.visibilityState === "visible") start();
  else document.addEventListener("visibilitychange", function f() {
    if (document.visibilityState === "visible") { document.removeEventListener("visibilitychange", f); start(); }
  });
};
document.head.appendChild(s);
document.addEventListener("click", click, true);
document.addEventListener("auxclick", click, true);

/* short privacy note, follows the language switch */
const NOTE = {
  fr: ["Visites et clics comptés sans cookies, avec ", "."],
  en: ["Visits and clicks are counted without cookies, using ", "."],
  de: ["Besuche und Klicks werden ohne Cookies gezählt, mit ", "."]
};
const box = document.createElement(site === "home" ? "p" : "span");
if (site === "home") box.className = "mail";
const note = () => {
  const n = NOTE[document.documentElement.lang.slice(0, 2)] || NOTE.fr, a = document.createElement("a");
  a.href = "https://www.goatcounter.com/help/privacy"; a.textContent = "GoatCounter"; a.style.color = "inherit";
  box.replaceChildren(n[0], a, n[1]);
};
note();
const slot = document.querySelector("footer .wrap") || document.querySelector("main");
if (slot) slot.appendChild(box);
new MutationObserver(note).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
