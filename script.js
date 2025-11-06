// Shared UI + storage logic for the multi-page site

// small helpers
function el(id){ return document.getElementById(id) }
function qs(sel){ return document.querySelector(sel) }

// theme toggle (persistent)
const THEME_KEY = 'bluwigo_theme';
function applyTheme(theme){
  if(theme === 'light') document.documentElement.classList.add('light-theme');
  else document.documentElement.classList.remove('light-theme');
  localStorage.setItem(THEME_KEY, theme);
}
document.querySelectorAll('.theme-toggle').forEach(btn=>{
  btn?.addEventListener('click', ()=>{
    const isLight = document.documentElement.classList.toggle('light-theme');
    applyTheme(isLight ? 'light' : 'dark');
    btn.textContent = isLight ? '☀️' : '🌙';
  })
});
// load theme
applyTheme(localStorage.getItem(THEME_KEY) || 'dark');


// Small nav toggle for mobile
document.querySelectorAll('.nav-toggle').forEach(toggle=>{
  toggle?.addEventListener('click', ()=>{
    document.querySelectorAll('.nav a').forEach(a=>{
      if(!a.classList.contains('cta')) a.style.display = a.style.display === 'inline-block' ? 'none' : 'inline-block';
    });
  })
});

// homepage quick tracker
const homeTrackBtn = el('homeTrackBtn');
if(homeTrackBtn){
  homeTrackBtn.addEventListener('click', () => {
    const q = el('homeTrackInput').value.trim();
    if(!q) return el('homeTrackResult').textContent = 'Enter a Case ID.';
    const raw = localStorage.getItem(q);
    if(!raw) {
      el('homeTrackResult').textContent = 'No case found in this demo.';
      return;
    }
    const c = JSON.parse(raw);
    el('homeTrackResult').textContent = `Status: ${c.status || 'Pending review'} • Created: ${new Date(c.createdAt).toLocaleString()}`;
  });
}

// FORM: submit case (submit.html)
const caseForm = el('caseForm');
if(caseForm){
  caseForm.addEventListener('submit', async (e)=>{
    e.preventDefault();
    // gather
    const id = genCaseId();
    const data = {
      id,
      name: el('name').value.trim(),
      email: el('email').value.trim(),
      wallet: el('wallet').value.trim(),
      txid: el('txid').value.trim(),
      amount: el('amount').value || '',
      story: el('story').value || '',
      createdAt: new Date().toISOString(),
      status: 'Pending review',
      statusHistory: [{ts:new Date().toISOString(), status:'Pending review'}],
      evidence: null
    };

    // read optional small file
    const file = el('evidence')?.files?.[0];
    if(file && file.size < 2_500_000){ // limit ~2.5MB for demo
      data.evidence = await readFileAsDataURL(file);
    }

    // persist in localStorage keyed by case id
    localStorage.setItem(id, JSON.stringify(data));
    // show submitted box
    el('newCaseId').textContent = id;
    el('submitted').style.display = 'block';
    // link to tracker
    el('gotoTrack').href = 'track.html?case=' + encodeURIComponent(id);

    // copy button
    el('copyCaseBtn').onclick = ()=>{ navigator.clipboard.writeText(id).then(()=>alert('Copied ID')) }

    // scroll to result
    el('submitted').scrollIntoView({behavior:'smooth'});
  })
}

// TRACK: look up case (track.html)
const trackBtn = el('trackBtn');
if(trackBtn){
  trackBtn.addEventListener('click', ()=> {
    const id = el('caseIdInput').value.trim();
    if(!id) return;
    renderTracker(id);
  });

  // if URL has ?case=ID show it
  const urlParams = new URLSearchParams(location.search);
  const preCase = urlParams.get('case');
  if(preCase){
    el('caseIdInput').value = preCase;
    renderTracker(preCase);
    window.scrollTo({top:0,behavior:'smooth'});
  }
}

function renderTracker(id){
  const raw = localStorage.getItem(id);
  const result = el('trackResult'), not = el('notFound');
  if(!raw){ result.style.display='none'; not.style.display='block'; return }
  not.style.display='none'; result.style.display='block';
  const c = JSON.parse(raw);
  el('trackCaseId').textContent = c.id;
  const list = el('statusList'); list.innerHTML = '';
  (c.statusHistory || []).forEach(s=>{
    const li = document.createElement('li');
    li.textContent = `${new Date(s.ts).toLocaleString()} — ${s.status}`;
    list.appendChild(li);
  });
}

// small helpers
function genCaseId(){ return 'CASE-' + Math.random().toString(36).substr(2,6).toUpperCase() }
function readFileAsDataURL(file){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=rej; r.readAsDataURL(file); }) }

// scroll reveal for sections
const sections = document.querySelectorAll('main .container, .card, section');
if('IntersectionObserver' in window){
  const obs = new IntersectionObserver((entries)=>{ entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('visible'); }) }, {threshold:0.12});
  sections.forEach(s=>obs.observe(s));
} else { sections.forEach(s=>s.classList.add('visible')) }

// small runtime tasks
const yr = new Date().getFullYear(); const yEl = document.getElementById('year'); if(yEl) yEl.textContent = yr;
