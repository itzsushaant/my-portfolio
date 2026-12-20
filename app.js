/* =========================================================
   THEME PERSISTENCE & PRELOADER
========================================================= */
(function initTheme() {
  const saved = localStorage.getItem('sushaant_theme');
  if (saved === 'light' || saved === 'dark') {
    document.documentElement.setAttribute('data-theme', saved);
  }
})();

const fallbackSvgAvatar = "data:image/svg+xml;utf8," + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1e1b4b"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="200" height="200" fill="url(#g)"/>
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#e2e8f0" font-family="sans-serif" font-weight="800" font-size="64">SBS</text>
  </svg>
`);

function setupAvatarImages() {
  const savedPhoto = localStorage.getItem('sushaant_avatar_preview');
  document.querySelectorAll('.avatar-fallback-target').forEach(img => {
    if (savedPhoto) img.src = savedPhoto;
    img.addEventListener('error', function () {
      if (this.src !== fallbackSvgAvatar) this.src = fallbackSvgAvatar;
    });
  });
}

function triggerAvatarUpload() {
  document.getElementById('avatarUploadInput').click();
}

document.getElementById('avatarUploadInput')?.addEventListener('change', function (e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = reader.result;
    document.querySelectorAll('.avatar-fallback-target').forEach(img => {
      img.src = dataUrl;
    });
    try { localStorage.setItem('sushaant_avatar_preview', dataUrl); } catch (_) {}
    showToast('Profile photo preview updated!');
  };
  reader.readAsDataURL(file);
});

window.addEventListener('DOMContentLoaded', () => {
  setupAvatarImages();

  const bar = document.getElementById('loaderBar');
  const text = document.getElementById('loaderText');
  const preloader = document.getElementById('preloader');
  const steps = [
    { p: '35%', t: 'Loading AI & Dev Credentials...' },
    { p: '72%', t: 'Syncing GitHub & Bento Grid...' },
    { p: '100%', t: 'Welcome, S B Sushaant' }
  ];
  let i = 0;
  const timer = setInterval(() => {
    if (i < steps.length) {
      bar.style.width = steps[i].p;
      text.textContent = steps[i].t;
      i++;
    } else {
      clearInterval(timer);
      setTimeout(() => preloader.classList.add('hidden'), 240);
    }
  }, 220);

  renderCerts();
  populateGoogleModal();
  fetchGitHubRepos();

  if (!navigator.onLine) {
    triggerErrorView('OFFLINE');
  } else {
    handleHashRoute();
  }
});

/* =========================================================
   BRAND ICONS & CERTIFICATIONS VAULT
========================================================= */
const brandIcons = {
  google: `<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"/></svg>`,
  meta: `<svg viewBox="0 0 24 24" width="18" height="18" fill="#0668E1"><path d="M16.95 6c-1.85 0-3.36 1.25-4.95 3.55C10.41 7.25 8.9 6 7.05 6C3.93 6 2 8.75 2 12.15C2 15.66 4.02 18 6.82 18c1.69 0 2.95-.93 4.49-3.25l.69-1.05l.69 1.05C14.23 17.07 15.49 18 17.18 18C19.98 18 22 15.66 22 12.15C22 8.75 20.07 6 16.95 6zM6.88 15.6c-1.44 0-2.48-1.35-2.48-3.45c0-2.06 1.04-3.75 2.65-3.75c1.25 0 2.34 1.06 3.74 3.35c-1.47 2.29-2.55 3.85-3.91 3.85zm10.24 0c-1.36 0-2.44-1.56-3.91-3.85c1.4-2.29 2.49-3.35 3.74-3.35c1.61 0 2.65 1.69 2.65 3.75c0 2.1-1.04 3.45-2.48 3.45z"/></svg>`,
  deloitte: `<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="9" fill="#86BC25"/><text x="12" y="15.5" font-size="10" font-weight="800" text-anchor="middle" fill="#000">D.</text></svg>`,
  ibm: `<svg viewBox="0 0 24 24" width="18" height="18"><rect x="2" y="6" width="20" height="12" rx="2" fill="#054ADA"/><text x="12" y="15" font-size="8.5" font-weight="800" text-anchor="middle" fill="#fff">IBM</text></svg>`
};

const certifications = [
  {
    title: "Google AI Professional Certificate (8-Course Specialization)",
    issuer: "Google • Coursera",
    category: "google",
    brand: "google",
    date: "Dec 19, 2026",
    featured: true,
    desc: "Completed 8 courses, built 20+ AI artifacts, and vibe-coded a custom AI solution across brainstorming, research, writing, data, and app deployment.",
    verifyUrl: "https://coursera.org/verify/professional-cert/0IO20DHF8H53",
    isGoogleParent: true
  },
  {
    title: "Programming with JavaScript",
    issuer: "Meta • Coursera",
    category: "meta",
    brand: "meta",
    date: "Dec 14, 2026",
    desc: "Core JavaScript programming paradigms, DOM manipulation, unit testing, and asynchronous web development.",
    verifyUrl: "https://coursera.org/verify/0E2K1KKEI3X1"
  },
  {
    title: "Data Analytics Job Simulation",
    issuer: "Deloitte • Forage",
    category: "industry",
    brand: "deloitte",
    date: "Sep 13, 2026",
    desc: "Completed practical enterprise simulation tasks in Data Analysis and Forensic Technology.",
    pdfUrl: "certificates/deloitte-data-analytics.pdf"
  },
  {
    title: "Getting Started with Artificial Intelligence",
    issuer: "IBM SkillsBuild • Credly",
    category: "industry",
    brand: "ibm",
    date: "Feb 04, 2026",
    desc: "Foundational artificial intelligence concepts, machine learning workflows, ethics, and enterprise AI applications.",
    verifyUrl: "https://www.credly.com/badges/bec90f96-d009-4045-bfe9-f098388476dc"
  },
  {
    title: "Introduction to Front-End Development",
    issuer: "Meta • Coursera",
    category: "meta",
    brand: "meta",
    date: "Sep 03, 2025",
    desc: "Modern web architecture, semantic HTML5, responsive CSS styling, and UI frameworks.",
    verifyUrl: "https://coursera.org/verify/UWFTK9OL2MP1"
  },
  {
    title: "Version Control",
    issuer: "Meta • Front-End Track",
    category: "meta",
    brand: "meta",
    date: "Verified Skill",
    desc: "Git workflows, branching, pull requests, command-line collaboration, and GitHub repository management.",
    verifyUrl: "https://www.linkedin.com/in/itzsushaant/"
  },
  { title: "AI for App Deployment", issuer: "Google • Coursera", category: "google", brand: "google", date: "Dec 19, 2026", desc: "Part of Google AI Professional Certificate — Deploying and scaling custom AI applications.", verifyUrl: "https://coursera.org/verify/QQRHKNUY3ZU4" },
  { title: "AI for App Building", issuer: "Google • Coursera", category: "google", brand: "google", date: "Dec 19, 2026", desc: "Part of Google AI Professional Certificate — Vibe coding and rapid prototyping with AI.", verifyUrl: "https://coursera.org/verify/HXNNCWACWU88" },
  { title: "AI for Data Analysis", issuer: "Google • Coursera", category: "google", brand: "google", date: "Dec 19, 2026", desc: "Part of Google AI Professional Certificate — Extracting patterns, cleaning, and visualizing data via AI.", verifyUrl: "https://coursera.org/verify/M79O8ZLT8SRJ" },
  { title: "AI for Content Creation", issuer: "Google • Coursera", category: "google", brand: "google", date: "Dec 19, 2026", desc: "Part of Google AI Professional Certificate — Multimodal media generation and creative workflows.", verifyUrl: "https://coursera.org/verify/FJEPIFH2V012" },
  { title: "AI for Writing and Communicating", issuer: "Google • Coursera", category: "google", brand: "google", date: "Dec 19, 2026", desc: "Part of Google AI Professional Certificate — Structured prompt writing and executive communication.", verifyUrl: "https://coursera.org/verify/AIRYPMRLRU8N" },
  { title: "AI for Research and Insights", issuer: "Google • Coursera", category: "google", brand: "google", date: "Dec 18, 2026", desc: "Part of Google AI Professional Certificate — Synthesizing research sources and evaluating AI outputs.", verifyUrl: "https://coursera.org/verify/1UB9O051EETU" },
  { title: "AI for Brainstorming and Planning", issuer: "Google • Coursera", category: "google", brand: "google", date: "Dec 18, 2026", desc: "Part of Google AI Professional Certificate — Ideation frameworks, project scoping, and problem decomposition.", verifyUrl: "https://coursera.org/verify/H1EKBG36UPCP" },
  { title: "AI Fundamentals", issuer: "Google • Coursera", category: "google", brand: "google", date: "Dec 18, 2026", desc: "Part of Google AI Professional Certificate — Core LLM principles, prompting strategies, and responsible AI.", verifyUrl: "https://coursera.org/verify/IDCLS8QKP6L7" }
];

let activeCategory = 'all';

function filterCerts(cat, btn) {
  activeCategory = cat;
  document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderCerts();
}

function renderCerts() {
  const grid = document.getElementById('certGrid');
  if (!grid) return;
  const query = (document.getElementById('certSearch')?.value || '').toLowerCase().trim();

  const filtered = certifications.filter(c => {
    const matchCat = activeCategory === 'all' || c.category === activeCategory;
    const matchSearch = !query ||
      c.title.toLowerCase().includes(query) ||
      c.issuer.toLowerCase().includes(query) ||
      c.desc.toLowerCase().includes(query);
    return matchCat && matchSearch;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="card col-12" style="grid-column:1/-1;text-align:center;padding:40px;">
      <div style="font-weight:700;font-size:1.05rem;">No matching credentials found</div>
      <div class="subcourse-sub" style="margin-top:6px;">Try clearing your search filter.</div>
    </div>`;
    return;
  }

  grid.innerHTML = filtered.map(c => {
    let actionBtn = '';
    if (c.pdfUrl) {
      actionBtn = `<a class="verify-btn" href="${c.pdfUrl}" target="_blank" rel="noopener">View PDF ↗</a>`;
    } else if (c.isGoogleParent) {
      actionBtn = `
        <div class="btn-pair">
          <button class="verify-btn" onclick="openGoogleModal()">8 Courses</button>
          <a class="verify-btn" href="${c.verifyUrl}" target="_blank" rel="noopener">Verify ↗</a>
        </div>`;
    } else {
      actionBtn = `<a class="verify-btn" href="${c.verifyUrl}" target="_blank" rel="noopener">Verify Credential ↗</a>`;
    }

    return `
      <article class="card cert-card ${c.featured ? 'featured' : ''}">
        <div>
          <div class="cert-head">
            <div class="issuer-badge">
              <div class="issuer-logo">${brandIcons[c.brand]}</div>
              <span>${c.issuer}</span>
            </div>
            <span class="cert-date">${c.date}</span>
          </div>
          <h3 class="cert-title" style="margin-top:14px;">${c.title}</h3>
          <p class="cert-desc" style="margin-top:8px;">${c.desc}</p>
        </div>
        <div class="cert-footer">
          <span style="font-size:0.74rem;color:var(--accent-emerald);font-weight:700;">● Verified</span>
          ${actionBtn}
        </div>
      </article>
    `;
  }).join('');
}

/* =========================================================
   LIVE GITHUB API INTEGRATION (github.com/itzsushaant)
========================================================= */
async function fetchGitHubRepos() {
  const grid = document.getElementById('githubRepoGrid');
  const pill = document.getElementById('repoCountPill');
  if (!grid) return;

  grid.innerHTML = `<div class="subcourse-sub">Fetching public repositories for @itzsushaant...</div>`;
  try {
    const res = await fetch('https://api.github.com/users/itzsushaant/repos?sort=updated&per_page=6');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const repos = await res.json();

    if (!Array.isArray(repos) || repos.length === 0) {
      pill.textContent = '0';
      grid.innerHTML = `
        <div class="card cert-card" style="grid-column:1/-1;">
          <h3 class="cert-title">Public Repositories Ready on GitHub</h3>
          <p class="cert-desc">Visit github.com/itzsushaant to explore codebases, HTML/JS labs, and AI experiments.</p>
          <div class="cert-footer">
            <a class="verify-btn" href="https://github.com/itzsushaant" target="_blank" rel="noopener">Open GitHub Profile ↗</a>
          </div>
        </div>`;
      return;
    }

    pill.textContent = repos.length;
    grid.innerHTML = repos.map(repo => `
      <article class="card cert-card">
        <div>
          <div class="cert-head">
            <span class="issuer-badge">${repo.language || 'Code'}</span>
            <span class="cert-date">★ ${repo.stargazers_count} • Forks ${repo.forks_count}</span>
          </div>
          <h3 class="cert-title" style="margin-top:12px;">${repo.name}</h3>
          <p class="cert-desc" style="margin-top:8px;">${repo.description || 'Repository by S B Sushaant on GitHub.'}</p>
        </div>
        <div class="cert-footer">
          <span class="subcourse-sub">Updated ${new Date(repo.updated_at).toLocaleDateString()}</span>
          <a class="verify-btn" href="${repo.html_url}" target="_blank" rel="noopener">Source Code ↗</a>
        </div>
      </article>
    `).join('');
  } catch (err) {
    pill.textContent = 'Git';
    grid.innerHTML = `
      <div class="card cert-card" style="grid-column:1/-1;">
        <h3 class="cert-title">Connect Live to GitHub (@itzsushaant)</h3>
        <p class="cert-desc">Unable to reach GitHub REST API right now (${err.message}). Click below to inspect repositories directly.</p>
        <div class="cert-footer">
          <button class="verify-btn" onclick="fetchGitHubRepos()">Retry Sync</button>
          <a class="verify-btn" href="https://github.com/itzsushaant" target="_blank" rel="noopener">Open github.com/itzsushaant ↗</a>
        </div>
      </div>`;
  }
}

/* =========================================================
   MODALS: GOOGLE AI 8 COURSES & ATS RESUME
========================================================= */
function populateGoogleModal() {
  const container = document.getElementById('googleSubcourses');
  if (!container) return;
  const subcourses = certifications.slice(6);
  container.innerHTML = subcourses.map((s, idx) => `
    <div class="subcourse-row">
      <div>
        <div class="subcourse-title">${idx + 1}. ${s.title}</div>
        <div class="subcourse-sub">Issued ${s.date}</div>
      </div>
      <a class="verify-btn" href="${s.verifyUrl}" target="_blank" rel="noopener">Verify ↗</a>
    </div>
  `).join('');
}

function openGoogleModal() { document.getElementById('googleModal').classList.add('open'); }
function closeGoogleModal() { document.getElementById('googleModal').classList.remove('open'); }
function openResumeModal() { document.getElementById('resumeModal').classList.add('open'); }
function closeResumeModal() { document.getElementById('resumeModal').classList.remove('open'); }

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeGoogleModal();
    closeResumeModal();
  }
});

/* =========================================================
   ROUTER & AUTOMATIC ERROR HANDLING (404 / OFFLINE / RUNTIME)
========================================================= */
const viewMeta = {
  overview: { title: "Dashboard Overview", sub: "AI Engineering, Vibe Coding & Front-End Development Portfolio" },
  projects: { title: "Projects & GitHub Showcase", sub: "Live Repositories (@itzsushaant) & Applied AI Capstones" },
  certifications: { title: "Certifications Vault", sub: "14 Verified Industry & Specialization Credentials" },
  education: { title: "Education & Journey", sub: "B.Tech Computer Science Engineering (2nd Year) @ SRMIST" },
  contact: { title: "Contact & Connect", sub: "Direct Channels for Internships, Freelance & Collaborations" },
  error: { title: "System Error", sub: "Connection or Route Fault Detected" }
};

let lastValidView = 'overview';

function navigateTo(viewName, updateHash = true) {
  if (!viewMeta[viewName] || viewName === 'error') {
    triggerErrorView('404', window.location.hash || `#${viewName}`);
    return;
  }

  lastValidView = viewName;
  document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
  document.getElementById(`view-${viewName}`)?.classList.add('active');

  document.querySelectorAll('.nav-btn, .dock-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });

  // Hide the top bar on the Contact Me page, show it on all other pages
  const topbar = document.querySelector('.topbar');
  if (topbar) {
    topbar.style.display = viewName === 'contact' ? 'none' : '';
  }

  document.getElementById('pageTitle').textContent = viewMeta[viewName].title;
  document.getElementById('pageSubtitle').textContent = viewMeta[viewName].sub;

  if (updateHash) {
    window.location.hash = viewName === 'overview' ? '' : `#${viewName}`;
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function triggerErrorView(type = '404', detail = '') {
  const topbar = document.querySelector('.topbar');
  if (topbar) topbar.style.display = '';

  document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
  document.getElementById('view-error')?.classList.add('active');
  document.querySelectorAll('.nav-btn, .dock-btn').forEach(btn => btn.classList.remove('active'));

  const codeEl = document.getElementById('errorCode');
  const headEl = document.getElementById('errorHeading');
  const subEl = document.getElementById('errorSub');
  const termEl = document.getElementById('errorTerminal');

  if (type === 'OFFLINE') {
    document.getElementById('pageTitle').textContent = 'Connection Lost';
    document.getElementById('pageSubtitle').textContent = 'Waiting for network signal to restore...';
    codeEl.textContent = 'NET::ERR';
    headEl.textContent = 'Network Connection Lost';
    subEl.textContent = 'It looks like your device went offline. Some external verification links and GitHub sync require an active internet connection.';
    termEl.innerHTML = `
      <div><span class="err-red">ERR_INTERNET_DISCONNECTED:</span> Device is currently offline.</div>
      <div><span class="err-cyan">DIAGNOSTIC:</span> Local Portfolio Shell cached & ready.</div>
      <div><span class="err-cyan">RECOVERY:</span> Dashboard will auto-resume once connection returns.</div>`;
  } else {
    document.getElementById('pageTitle').textContent = '404 — Route Not Found';
    document.getElementById('pageSubtitle').textContent = 'Requested route could not be resolved';
    codeEl.textContent = '404';
    headEl.textContent = 'Route Signal Lost in Cyberspace';
    subEl.textContent = 'Oops! The route or resource you requested does not exist or has been moved.';
    termEl.innerHTML = `
      <div><span class="err-red">ERR_MODULE_NOT_FOUND:</span> Could not resolve "${detail || 'unknown route'}".</div>
      <div><span class="err-cyan">DIAGNOSTIC:</span> Portfolio OS Kernel healthy • 14 credentials intact.</div>
      <div><span class="err-cyan">SUGGESTION:</span> Execute safe redirect to Dashboard Overview.</div>`;
  }
}

function handleHashRoute() {
  const hash = window.location.hash.replace('#', '').trim();
  if (!hash) navigateTo('overview', false);
  else if (viewMeta[hash] && hash !== 'error') navigateTo(hash, false);
  else triggerErrorView('404', `#${hash}`);
}

window.addEventListener('hashchange', handleHashRoute);
window.addEventListener('offline', () => triggerErrorView('OFFLINE'));
window.addEventListener('online', () => {
  showToast('Internet connection restored!');
  navigateTo(lastValidView || 'overview');
  fetchGitHubRepos();
});

/* =========================================================
   UTILITIES (THEME, TOAST, CONTACT)
========================================================= */
function toggleTheme() {
  const html = document.documentElement;
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('sushaant_theme', next);
  showToast(`Switched to ${next.charAt(0).toUpperCase() + next.slice(1)} Mode`);
}

function copyText(text, message) {
  navigator.clipboard.writeText(text).then(() => showToast(message)).catch(() => showToast(text));
}

let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function handleContactSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('senderName').value.trim();
  const email = document.getElementById('senderEmail').value.trim();
  const msg = document.getElementById('senderMsg').value.trim();
  const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${msg}`);
  showToast('Opening your email client...');
  window.location.href = `mailto:s.b.sushaant@gmail.com?subject=${subject}&body=${body}`;
}
/* =========================================================
   CIRCLE-CROPPED FAVICON FROM PROFILE PHOTO
========================================================= */
(function setCircleFavicon() {
  const img = new Image();
  img.src = localStorage.getItem('sushaant_avatar_preview') || 'profile.jpg';
  img.onload = () => {
    try {
      const size = 64;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = 0;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      const link = document.getElementById('favicon');
      if (link) {
        link.type = 'image/png';
        link.href = canvas.toDataURL('image/png');
      }
    } catch (_) {}
  };
})();
