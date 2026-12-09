/* Shared project switcher for the Vancore demo-projects site.
   Include on every project page:  <script src="../shared/switcher.js" data-project="<slug>" defer></script>
   Keys: [ = previous project, ] = next project, H = landing page. */
(function () {
  const PROJECTS = [
    { slug: "aspro",    name: "Aspro Cliffs Resort", ar: "أسبرو كليفس",      idea: "منتجع على جرف بحري",     country: "قبرص",        coords: "34.66300, 32.64000", accent: "#2FB5AE" },
    { slug: "canyon",   name: "Shaq Galala",         ar: "شق الجلالة",       idea: "منتجع جوه وادي صحراوي",  country: "مصر",         coords: "29.44581, 32.42658", accent: "#B4532A" },
    { slug: "island",   name: "Sambuk Island",       ar: "جزيرة سمبوك",      idea: "جزيرة خاصة وكوبري",      country: "السعودية",    coords: "22.39350, 39.12940", accent: "#2F6FE0" },
    { slug: "terraces", name: "Marsa Daraj",         ar: "مرسى دَرَج",        idea: "قرية مدرّجات على الجبل",  country: "مصر",         coords: "28.84777, 34.62923", accent: "#C2185B" },
    { slug: "caves",    name: "Marès Grotto Suites", ar: "أجنحة مارِس",       idea: "أجنحة محفورة في الجرف",  country: "إسبانيا (منورقة)", coords: "39.87130, 4.11711", accent: "#C9A24A" },
  ];
  /* vote-site copy: only the vote's projects */
  [{"slug": "canyon", "name": "Shaq Galala", "ar": "شق الجلالة", "idea": "منتجع جوه وادي صحراوي: فيلات وفندق محفورين في حيطتين الشق، وكباري إزاز بينهم.", "country": "مصر", "coords": "", "accent": "#B4532A"}, {"slug": "terraces", "name": "Marsa Daraj", "ar": "مرسى دَرَج", "idea": "قرية بيوت على 12 مدرج نازلة من الجبل لحد مرسى صغير، على خليج فاضي في جنوب سينا.", "country": "مصر", "coords": "", "accent": "#C2185B"}, {"slug": "island", "name": "Sambuk Island", "ar": "جزيرة سمبوك", "idea": "جزيرة صخرية في لاجون على البحر الأحمر، كوبري حوالي 600 م من البر، وفيلات وفندق ومارينا.", "country": "السعودية", "coords": "", "accent": "#2F6FE0"}, {"slug": "siwa", "name": "KERSHEF · Siwa", "ar": "كرشيف · سيوة", "idea": "منتجع بيئي على شط بحيرة سيوة: البحيرة المالحة والنخل وبحر الرمال الأعظم في مشية واحدة.", "country": "مصر", "coords": "", "accent": "#2BB3B1"}].forEach(x => { if (!PROJECTS.some(p => p.slug === x.slug)) PROJECTS.push(x); });
  PROJECTS.splice(0, PROJECTS.length, ...["canyon", "terraces", "island", "siwa"].map(s => PROJECTS.find(p => p.slug === s)));
  window.VANCORE_PROJECTS = PROJECTS;
  const me = document.currentScript && document.currentScript.dataset.project;
  if (!me) return; // landing page only reads the list
  const i = PROJECTS.findIndex(p => p.slug === me);
  if (i < 0) return;
  const prev = PROJECTS[(i + PROJECTS.length - 1) % PROJECTS.length];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const cur = PROJECTS[i];
  const go = slug => { location.href = slug ? `../${slug}/index.html` : "../../index.html"; };

  function mount() {
    const host = document.createElement("div");
    host.id = "vancore-switcher";
    document.body.appendChild(host);
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `
<style>
  :host { all: initial; }
  .bar { position: fixed; left: 50%; bottom: 22px; transform: translateX(-50%); z-index: 2147483000;
    display: flex; align-items: center; gap: 4px; padding: 6px; direction: rtl;
    background: rgba(12,14,18,.72); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
    border: 1px solid rgba(255,255,255,.14); border-radius: 999px; box-shadow: 0 10px 40px rgba(0,0,0,.35);
    font: 500 15px/1 'Tajawal', 'Segoe UI', Tahoma, sans-serif; color: #fff; transition: transform .35s, opacity .35s; }
  .bar.hide { transform: translate(-50%, 140%); opacity: 0; }
  button { all: unset; cursor: pointer; padding: 10px 16px; border-radius: 999px; color: #fff; white-space: nowrap; }
  button:hover, button:focus-visible { background: rgba(255,255,255,.12); }
  .home { display: flex; align-items: center; gap: 10px; }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: ${cur.accent}; box-shadow: 0 0 12px ${cur.accent}; }
  .menu { position: absolute; bottom: calc(100% + 10px); left: 50%; transform: translateX(-50%); min-width: 300px;
    background: rgba(12,14,18,.92); border: 1px solid rgba(255,255,255,.14); border-radius: 18px; padding: 8px; display: none; }
  .menu.open { display: block; }
  .menu button { display: flex; width: calc(100% - 32px); justify-content: space-between; gap: 18px; }
  .menu small { opacity: .6; }
  .menu .on { background: rgba(255,255,255,.08); }
  .menu .all { border-top: 1px solid rgba(255,255,255,.12); margin-top: 6px; border-radius: 12px; }
  @media (max-width: 600px) { .nm { display: none; } .bar { bottom: 14px; } button { padding: 10px 14px; } }
  .sw { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-left: 8px; }
</style>
<div class="bar" part="bar">
  <button class="prev" title="المشروع اللي قبله  [ ">→ <span class="nm">${prev.ar}</span></button>
  <button class="home" title="كل المشاريع"><span class="dot"></span>${cur.ar} ▾</button>
  <button class="next" title="المشروع اللي بعده  ] "><span class="nm">${next.ar}</span> ←</button>
  <div class="menu">
    ${PROJECTS.map(p => `<button data-s="${p.slug}" class="${p.slug === me ? "on" : ""}"><span><span class="sw" style="background:${p.accent}"></span>${p.ar}</span><small>${p.country}</small></button>`).join("")}
    <button data-s="" class="all"><span>كل المشاريع (الصفحة الرئيسية)</span><small>H</small></button>
  </div>
</div>`;
    const bar = root.querySelector(".bar"), menu = root.querySelector(".menu");
    root.querySelector(".prev").onclick = () => go(prev.slug);
    root.querySelector(".next").onclick = () => go(next.slug);
    root.querySelector(".home").onclick = e => { e.stopPropagation(); menu.classList.toggle("open"); };
    menu.querySelectorAll("button").forEach(b => b.onclick = () => go(b.dataset.s));
    document.addEventListener("click", () => menu.classList.remove("open"));
    let last = scrollY;
    addEventListener("scroll", () => { bar.classList.toggle("hide", scrollY > last && scrollY > 200); last = scrollY; }, { passive: true });
    addEventListener("keydown", e => {
      if (e.target.closest && e.target.closest("input,textarea,select,[contenteditable]")) return;
      if (e.key === "[") go(prev.slug);
      else if (e.key === "]") go(next.slug);
      else if (e.key === "h" || e.key === "H") go("");
    });
  }
  if (document.body) mount(); else addEventListener("DOMContentLoaded", mount);
})();
