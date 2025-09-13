/* ========= Site Config (edit once) ========= */
const CONFIG = {
  siteName: "Media & Political Influence",
  team: ["Karim", "Nick", "Kevin", "Alex",], // <— edit your 5 names
  school: "Kivinan — 13eA · 2025",
  defaultLang: "en" // "en" or "de"
};

/* ========= Shared Elements ========= */
const root = document.documentElement;
const savedTheme = localStorage.getItem("theme");
if(savedTheme === "light"){ root.classList.add("light"); }
function initHeaderActive(){
  const navLinks = [...document.querySelectorAll('nav a')];
  const current = location.pathname.split('/').pop() || 'index.html';
  navLinks.forEach(a=>{
    const href = a.getAttribute('href');
    if(href.endsWith(current)) a.classList.add('active');
  });
}
function initThemeToggle(){
  const btn = document.getElementById('themeToggle');
  if(!btn) return;
  btn.addEventListener('click', ()=>{
    root.classList.toggle('light');
    localStorage.setItem('theme', root.classList.contains('light') ? 'light' : 'dark');
  });
}
function initReveal(){
  const io = new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('show'); io.unobserve(e.target); }
    });
  }, { rootMargin:'0px 0px -10% 0px', threshold:.05 });
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
}

/* ========= Language Switch (show/hide blocks) =========
   Put duplicated text in <span class="lang en">..</span> and <span class="lang de">..</span>.
   Or wrap paragraphs with <div class="lang en">..</div> + <div class="lang de">..</div>
*/
function setLang(lang){
  document.querySelectorAll('.lang').forEach(el=>{
    el.style.display = el.classList.contains(lang) ? '' : 'none';
  });
  localStorage.setItem('lang', lang);
  // update html lang attr & button label
  document.documentElement.setAttribute('lang', lang);
  const lb = document.getElementById('langLabel'); if(lb) lb.textContent = (lang==='de'?'DE':'EN');
}
function initLang(){
  const stored = localStorage.getItem('lang') || CONFIG.defaultLang;
  setLang(stored);
  const btn = document.getElementById('langToggle'); if(!btn) return;
  btn.addEventListener('click', ()=>{
    const next = (localStorage.getItem('lang')==='en') ? 'de' : 'en';
    setLang(next);
  });
}

/* ========= Footer inject team ========= */
function injectFooter(){
  const teamEl = document.getElementById('teamNames');
  if(teamEl) teamEl.textContent = CONFIG.team.join(' · ');
  const siteNameEls = document.querySelectorAll('.siteName');
  siteNameEls.forEach(el=> el.textContent = CONFIG.siteName);
  const schoolEl = document.getElementById('school'); if(schoolEl) schoolEl.textContent = CONFIG.school;
}

/* ========= Simple chart helpers (no libs) ========= */
const SimpleCharts = {
  bar(canvas, {labels, values, title}){
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0,0,W,H);
    // bg
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--panel');
    ctx.fillRect(0,0,W,H);
    const max = Math.max(...values) * 1.15;
    const pad = 40, bw = (W - pad*2) / values.length * .8;
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--muted');
    ctx.font = '12px system-ui';
    // axes
    ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.beginPath();
    ctx.moveTo(pad, H-pad); ctx.lineTo(W-pad, H-pad); ctx.stroke();
    // bars
    values.forEach((v,i)=>{
      const x = pad + (i+0.1) * ((W - pad*2)/values.length);
      const h = (H - pad*2) * (v/max);
      const y = H - pad - h;
      const grad = ctx.createLinearGradient(0,y,0,H-pad);
      grad.addColorStop(0, getComputedStyle(root).getPropertyValue('--brand'));
      grad.addColorStop(1, getComputedStyle(root).getPropertyValue('--brand2'));
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, bw, h);
      // labels
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--muted');
      ctx.textAlign='center';
      ctx.fillText(labels[i], x+bw/2, H-pad+14);
      ctx.fillText(values[i], x+bw/2, y-4);
    });
    if(title){ ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text'); ctx.font='bold 14px system-ui'; ctx.fillText(title, pad, 22); }
  },
  donut(canvas, {labels, values, title}){
    const ctx=canvas.getContext('2d'); const W=canvas.width, H=canvas.height; ctx.clearRect(0,0,W,H);
    const cx=W/2, cy=H/2, r=Math.min(W,H)/2-12; const total=values.reduce((a,b)=>a+b,0);
    let start=-Math.PI/2; const colors=[
      getComputedStyle(root).getPropertyValue('--brand'),
      getComputedStyle(root).getPropertyValue('--brand2'),
      getComputedStyle(root).getPropertyValue('--accent'),
      '#ffd36e','#ff6b6b','#6bffb0'
    ];
    values.forEach((v,i)=>{
      const ang = (v/total)*Math.PI*2;
      ctx.beginPath(); ctx.moveTo(cx,cy);
      ctx.fillStyle=colors[i%colors.length]; ctx.arc(cx,cy,r,start,start+ang); ctx.closePath(); ctx.fill();
      start+=ang;
    });
    // hole
    ctx.globalCompositeOperation='destination-out';
    ctx.beginPath(); ctx.arc(cx,cy,r*0.58,0,Math.PI*2); ctx.fill(); ctx.globalCompositeOperation='source-over';
    // legend
    ctx.font='12px system-ui'; ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--muted');
    labels.forEach((l,i)=>{ ctx.fillText(`${l}: ${values[i]}`, 12, 18+i*16); });
    if(title){ ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text'); ctx.font='bold 14px system-ui'; ctx.fillText(title, 12, H-10); }
  }
};

/* ========= Init per page ========= */
document.addEventListener('DOMContentLoaded', ()=>{
  initHeaderActive(); initThemeToggle(); initLang(); initReveal(); injectFooter();
  // Page-specific hooks
  if(typeof window.pageInit === 'function') window.pageInit(SimpleCharts);
});
