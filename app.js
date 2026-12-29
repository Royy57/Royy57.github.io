'use strict';
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function safeURL(value) {
  if (!value || typeof value !== 'string') return '';
  try { const url = new URL(value, location.href); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
}
const external = (url, label, cls = '') => safeURL(url) ? `<a class="${cls}" href="${escapeHTML(safeURL(url))}" target="_blank" rel="noopener noreferrer">${escapeHTML(label)}</a>` : '';
const tags = items => `<div class="tags">${items.map(item => `<span class="tag">${escapeHTML(item)}</span>`).join('')}</div>`;
const currentPage = document.body.dataset.page || 'home';
const draftMode = new URLSearchParams(location.search).get('draft') === '1';
function localLink(path) { return draftMode ? path + (path.includes('?') ? '&' : '?') + 'draft=1' : path; }
function header(profile) {
  const nav = [['home','index.html','Home'],['about','about.html','About'],['projects','projects.html','Projects'],['notes','field-notes.html','Field Notes'],['contact','contact.html','Contact']];
  return `<header class="header"><div class="wrap header-inner"><a class="brand" href="${localLink('index.html')}" aria-label="${escapeHTML(profile.name)} home">${escapeHTML(profile.brand)}<span>${escapeHTML(profile.brandSuffix)}</span></a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="navigation">Menu</button><nav id="navigation" class="nav" aria-label="Main navigation">${nav.map(([id,url,label])=>`<a href="${localLink(url)}" ${currentPage===id || currentPage==='project'&&id==='projects'?'aria-current="page"':''}>${label}</a>`).join('')}${external(profile.resume,'Résumé','resume')}</nav></div></header>`;
}
function footer(p) { return `<footer class="footer"><div class="wrap"><div class="footer-grid"><div><a class="brand" href="${localLink('index.html')}">${escapeHTML(p.brand)}<span>${escapeHTML(p.brandSuffix)}</span></a><p>${escapeHTML(p.footer)}</p></div><div><h3>Navigation</h3><div class="footer-links"><a href="${localLink('about.html')}">About</a><a href="${localLink('projects.html')}">Projects</a><a href="${localLink('field-notes.html')}">Field Notes</a><a href="${localLink('contact.html')}">Contact</a></div></div><div><h3>Connect</h3><div class="footer-links">${external(p.github,'GitHub')}${external(p.linkedin,'LinkedIn')}${p.email?`<a href="mailto:${escapeHTML(p.email)}">Email</a>`:''}</div></div></div><div class="copyright">© ${new Date().getFullYear()} ${escapeHTML(p.name)}. All rights reserved.</div></div></footer>`; }
// Decorative drawings share a 160 × 88 coordinate system.
const cube = '<path d="M0 -23 23 -11V13L0 25 -23 13V-11Z M-23 -11 0 1 23 -11 M0 1V25"/>';
function skillDrawing(title) {
  switch (title) {
    case 'Motion Planning & Control':
      return `<path class="guide" d="M16 76H144 M86 62Q113 78 144 47" stroke-dasharray="3 5"/>
        <path d="M26 76V70H66V76M33 70L39 58H53L59 70M40 54L55 22 68 27 52 59Z"/>
        <circle class="hub" cx="46" cy="57" r="7"/><circle cx="46" cy="57" r="2"/>
        <g class="joint"><path d="M60 17L110 28 107 38 59 30Z M74 25L97 30"/>
        <circle class="hub" cx="109" cy="33" r="6"/>
        <path d="M109 39V46 M100 54V46H118V54 M103 45V42H115V45"/>
        <path class="payload" d="M104 50H114V60H104Z"/></g>
        <circle class="hub" cx="61" cy="24" r="9"/><circle cx="61" cy="24" r="3"/>`;
    case 'Computer Vision':
      return `<path d="M49 13H31V30 M111 13H129V30 M31 58V75H49 M111 75H129V58"/>
        <g transform="translate(80 43)">${cube}</g>
        <path class="guide" stroke-dasharray="3 4" d="M80 20V44M57 56L80 44 103 56 M20 44H45 M115 44H140"/>
        <path class="scan" d="M38 20H122"/>`;
    case 'Localization & Mapping':
      return `<g class="guide"><circle cx="80" cy="44" r="36"/><circle cx="80" cy="44" r="23"/>
        <path d="M24 44H136 M80 4V84" stroke-dasharray="2 5"/></g>
        <path d="M33 29V17H55 M105 18H129V38 M32 52H51V69H66 M99 73H127V55"/>
        <g class="sweep"><path fill="currentColor" opacity=".22" stroke="none" d="M80 44L80 8A36 36 0 0 1 110 24Z"/><path d="M80 44L110 24"/></g>
        <circle class="hub" cx="80" cy="44" r="4"/>
        <g class="payload">${[[58,25],[95,30],[63,59],[109,52],[87,68]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</g>`;
    case 'Reinforcement Learning': {
      const layers = [[26,44,62],[14,34,54,74],[24,44,64],[34,54]];
      const x = i => 26 + 36*i;
      const edges = layers.slice(1).map((ys,i)=>ys.map(y=>layers[i].map(v=>`M${x(i)} ${v}L${x(i+1)} ${y}`).join('')).join('')).join('');
      return `<path class="guide" d="${edges}"/><path class="signal" d="M26 44L62 14 98 44 134 34 M26 62L62 54 98 64 134 54"/>
        ${layers.map((ys,i)=>ys.map(y=>`<circle class="hub" cx="${x(i)}" cy="${y}" r="4.3"/>`).join('')).join('')}`;
    }
    case 'Simulation & Sim-to-Real':
      return `<g transform="translate(37 43)" stroke-dasharray="3 4">${cube}</g>
        <path class="transfer" d="M70 44H90 M83 37L90 44 83 51"/>
        <g transform="translate(123 43)">${cube}<path class="payload" opacity=".4" d="M0 1L23 -11V13L0 25Z"/>
        <path class="payload" opacity=".18" d="M0 1L23 -11 0 -23 -23 -11Z"/></g>`;
    case 'Software & Deployment':
      return `<rect x="17" y="17" width="69" height="52" rx="6"/><path d="M17 30H86 M26 24H27 M33 24H34 M40 24H41 M31 41L39 49 31 57 M46 57H59"/>
        <path class="signal" d="M86 44H116V25H127 M116 44V63H127"/>
        <path d="M103 44H121 M115 38L121 44 115 50"/>
        ${[25,44,63].map(y=>`<rect x="125" y="${y-6}" width="23" height="12" rx="3"/><path class="led" d="M131 ${y}h2"/>`).join('')}`;
    default: return `<g transform="translate(80 43)">${cube}</g>`;
  }
}
function expertise(data) {
  return `<section class="section"><h2 class="section-title">${escapeHTML(data.pages.expertiseTitle)}</h2>
    <div class="expertise-grid">${data.expertise.map((group,i)=>`<article class="panel discipline">
      <div class="drafting" aria-hidden="true">
        <span>${String(i+1).padStart(2,'0')}</span>
        <svg viewBox="0 0 160 88" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${skillDrawing(group.title)}</svg>
      </div>
      <h3>${escapeHTML(group.title)}</h3>${tags(group.items)}
    </article>`).join('')}</div>
  </section>`;
}
function projectCard(p) {
  const image = safeURL(p.image);
  const repo = currentPage === 'home' && safeURL(p.repository);
  const href = repo || localLink('project.html?id=' + encodeURIComponent(p.id));
  const target = repo ? ' target="_blank" rel="noopener noreferrer"' : '';
  return `<article class="panel project-card">
    ${image ? `<img class="project-image" src="${escapeHTML(image)}" alt="${escapeHTML(p.imageAlt||p.title)}" loading="lazy">` : ''}
    <div class="eyebrow">${escapeHTML(p.category)}</div>
    <h3>${escapeHTML(p.title)}</h3>
    <p>${escapeHTML(p.summary)}</p>
    ${tags(p.tags)}
    <a class="project-link" href="${escapeHTML(href)}"${target} aria-label="${escapeHTML(p.title)} — ${repo ? 'View on GitHub (opens in new tab)' : 'View Project'}">
      ${repo ? 'View on GitHub' : 'View Project'} <span aria-hidden="true">${repo ? '↗' : '→'}</span>
    </a>
  </article>`;
}
// https://github.com/ros-infrastructure/artwork and https://github.com/devicons/devicon
function technologyStrip(names) {
  const logos = new Map([
    ['ROS 2','ros.svg'], ['Python','python.svg'], ['C++','cplusplus.svg'], ['OpenCV','opencv.svg'],
    ['PyTorch','pytorch.svg'], ['Gazebo','gazebo.svg'], ['Isaac Sim','nvidia.svg'], ['Docker','docker.svg'], ['Linux','linux.svg']
  ]);
  const items = names.map(name => {
    const file = logos.get(name);
    const label = escapeHTML(name);
    const mark = file ? `<img src="assets/tech/${file}" alt="">` : "";
    return `<span>${mark}${label}</span>`;
  }).join('');
  return `<div class="tech-strip">
    <div class="eyebrow">Core Technologies</div>
    <div class="tech-window"><div class="tech-track">
      <div class="tech-group">${items}</div>
      <div class="tech-group" aria-hidden="true">${items}</div>
    </div></div>
  </div>`;
}

function home(data) { const p=data.profile; return `<main id="main"><div class="worksite"><canvas aria-hidden="true"></canvas><section class="wrap hero"><div class="badge">${escapeHTML(p.role)}</div><h1>${escapeHTML(p.name)}</h1><h2 class="headline">${escapeHTML(p.headline)} <span>${escapeHTML(p.headlineAccent)}</span></h2><p class="hero-intro">${escapeHTML(p.intro)}</p><div class="actions"><a class="button primary" href="#featured">View My Work</a><a class="button" href="${localLink('about.html')}">About Me</a>${external(p.linkedin,'LinkedIn','button')}</div></section></div><div class="wrap">${technologyStrip(data.technologies)}${expertise(data)}<section class="section" id="featured"><h2 class="section-title">${escapeHTML(data.pages.featuredTitle)}</h2><div class="projects-grid">${data.projects.filter(p=>p.featured).map(projectCard).join('')}</div><div class="actions"><a class="button" href="${localLink('projects.html')}">View All Projects <span aria-hidden="true">→</span></a></div></section><section class="section"><h2 class="section-title">${escapeHTML(data.pages.quickLinksTitle)}</h2><div class="quick-grid">${[['about.html','About Me','Experience & education'],['projects.html','Projects','Robotics & vision work'],['contact.html','Contact','Get in touch']].map(([url,title,desc])=>`<a class="panel quick" href="${localLink(url)}"><div><strong>${title}</strong><p>${desc}</p></div><span aria-hidden="true">↗</span></a>`).join('')}</div></section></div></main>`; }
function heading(title,intro) { return `<div class="page-heading"><h1>${escapeHTML(title)}</h1><p>${escapeHTML(intro)}</p></div>`; }
function about(data) {
  const p = data.profile;
  const portrait = safeURL(p.portrait);
  return `<main id="main" class="wrap bio">
    <img class="bio-cover" src="assets/cover_pic.jpg" width="800" height="200" alt="">
    <section class="bio-intro">
      <div class="identity">
        ${portrait ? `<img class="portrait" src="${escapeHTML(portrait)}" alt="${escapeHTML(p.name)}">` : ''}
        <div>
          <h1>${escapeHTML(p.name)}</h1>
          <div class="organization">${escapeHTML(data.pages.aboutIntro)}</div>
          <div class="meta">${escapeHTML(p.location)}</div>
          ${external(p.resume,'Download Résumé','button')}
        </div>
        <div class="robot-crew">
          <canvas width="620" height="400" aria-label="Two construction robots building the initials SR"></canvas>
        </div>
      </div>
      <div class="prose">
        <h2 class="eyebrow">${escapeHTML(data.pages.aboutTitle)}</h2>
        ${p.about.map(t=>`<p>${escapeHTML(t)}</p>`).join('')}
      </div>
    </section>
    <section class="section">
      <h2 class="section-title">Experience</h2>
      <div class="timeline">${data.experience.map(e=>`<article class="career-row">
        <div class="meta">${escapeHTML(e.period)}<span>${escapeHTML(e.location)}</span></div>
        <div><h3>${escapeHTML(e.role)}</h3><div class="organization">${escapeHTML(e.organization)}</div>
        <p>${escapeHTML(e.description)}</p></div>
      </article>`).join('')}</div>
    </section>
    <section class="section">
      <h2 class="section-title">Education</h2>
      <div class="education-grid">${data.education.map(e=>`<article class="panel">
        <div class="meta">${escapeHTML(e.period)}</div><h3>${escapeHTML(e.degree)}</h3>
        <div class="organization">${escapeHTML(e.institution)}</div><p>${escapeHTML(e.description)}</p>
      </article>`).join('')}</div>
    </section>
  </main>`;
}
// Larger README demonstrations for the Projects page. Keep the homepage stills.
const projectDemos = new Map([
  ['stereo-slam', ['demo_kitti05.gif', 'Stereo mapping, loop closure and Nav2 paths on KITTI sequence 05']],
  ['lidar-occupancy-mapping', ['scene-0916_mapping.gif', 'A LiDAR occupancy grid grows alongside the camera view from nuScenes scene 0916']]
]);
const showcaseSizes = new Map([
  ['pick_place_gazebo.gif', [480,397]], ['counter_3d_boxes.jpg', [1167,777]],
  ['demo_kitti05.gif', [960,540]], ['scene-0916_mapping.gif', [1088,592]]
]);
function projectShowcase(p, i) {
  const detail = localLink('project.html?id=' + encodeURIComponent(p.id));
  const demo = projectDemos.get(p.id);
  const image = safeURL(p.image);
  const media = demo ? 'assets/projects/' + demo[0] : image;
  const size = showcaseSizes.get(media.split('/').pop());
  const alt = demo ? demo[1] : p.imageAlt || p.title;
  return `<article class="showcase">
    ${media ? `<a class="showcase-media" href="${escapeHTML(detail)}" aria-label="Explore ${escapeHTML(p.title)}">
      <picture>
        ${demo && image ? `<source media="(prefers-reduced-motion: reduce)" srcset="${escapeHTML(image)}">` : ''}
        <img src="${escapeHTML(media)}" ${size ? `width="${size[0]}" height="${size[1]}"` : ''} alt="${escapeHTML(alt)}" loading="lazy" decoding="async">
      </picture>
    </a>` : ''}
    <div class="showcase-copy">
      <div class="eyebrow"><span>${String(i+1).padStart(2,'0')}</span> ${escapeHTML(p.category)}</div>
      <h2>${escapeHTML(p.title)}</h2>
      <p>${escapeHTML(p.summary)}</p>
      ${p.results ? `<p class="showcase-result">${escapeHTML(p.results)}</p>` : ''}
      ${tags(p.tags)}
      <div class="showcase-actions">
        <a class="button" href="${escapeHTML(detail)}">Explore Project <span aria-hidden="true">→</span></a>
        ${external(p.repository,'GitHub ↗','source-link')}
      </div>
    </div>
  </article>`;
}
function projects(data) {
  return `<main id="main">
    <div class="assembly">
      <canvas aria-hidden="true"></canvas>
      <div class="wrap">${heading(data.pages.projectsTitle,data.pages.projectsIntro)}</div>
    </div>
    <div class="wrap showcases">
      ${data.projects.map(projectShowcase).join('') || '<p class="empty">Projects will be shared here soon.</p>'}
    </div>
  </main>`;
}
function contact(data) {
  const p = data.profile;
  const icon = path => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  const pin = icon('<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>');
  const clock = icon('<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>');
  const copy = icon('<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4v13h1"/>');
  const mail = icon('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>');
  const cards = [
    [p.linkedin, 'linkedin', 'LinkedIn', 'Connect professionally'],
    [p.github, 'github', 'GitHub', 'Explore my repositories'],
    [p.booking, 'meet', 'Google Meet', 'Book a 30-minute meeting']
  ];
  return `<main id="main" class="wrap connect">
    ${heading(data.pages.contactTitle,data.pages.contactIntro)}
    <canvas class="handshake" aria-hidden="true"></canvas>
    <div class="contact-grid">
      <section class="panel contact-card">
        <div class="eyebrow">Get in touch</div>
        <h2>Let’s talk robotics.</h2>
        <div class="contact-meta">${pin}${escapeHTML(p.location)}</div>
        <div class="contact-meta">${clock}<span><time id="porto-time"></time> · Local time</span></div>
        ${p.email ? `<div class="email-line"><a href="mailto:${escapeHTML(p.email)}">${escapeHTML(p.email)}</a>
          <button type="button" class="copy-email" title="Copy email address" aria-label="Copy email address">${copy}</button>
          <small role="status"></small></div>
          <a class="button primary" href="mailto:${escapeHTML(p.email)}">${mail} Send an Email</a>` : ''}
      </section>
      <section class="contact-links" aria-label="Profiles and scheduling">
        ${cards.filter(([url])=>safeURL(url)).map(([url,logo,title,description])=>`
          <a class="panel channel ${logo}" href="${escapeHTML(safeURL(url))}" target="_blank" rel="noopener noreferrer">
            <img src="assets/contact/${logo}.svg" alt="" width="40" height="40">
            <div><strong>${title}</strong><p>${description}</p></div><span aria-hidden="true">↗</span>
          </a>`).join('')}
      </section>
    </div>
  </main>`;
}
function initContact() {
  const time = document.querySelector('#porto-time');
  const format = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Lisbon',hour:'2-digit',minute:'2-digit'});
  function updateTime() { time.textContent = format.format(new Date()); }
  updateTime();
  setInterval(updateTime, 1000);
  const copy = document.querySelector('.copy-email');
  let reset;
  copy?.addEventListener('click',async ()=>{
    const address = copy.previousElementSibling;
    const message = copy.nextElementSibling;
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(address.textContent);
      message.textContent = 'Copied!';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      message.textContent = 'Selected for copying';
    }
    reset = setTimeout(()=>{message.textContent=''},2600);
  });
  import('./handshake.js').catch(error=>{
    document.querySelector('.handshake').remove();
    console.warn('Handshake unavailable',error);
  });
}
function project(data) { const id=new URLSearchParams(location.search).get('id'),p=data.projects.find(x=>x.id===id);if(!p){document.title='Project not found | '+data.profile.name;return `<main id="main" class="wrap">${heading('Project not found','This project may have been renamed or removed.')}<div class="center"><a class="button primary" href="${localLink('projects.html')}">Browse Projects</a></div></main>`;}document.title=p.title+' | '+data.profile.name;return `<main id="main" class="wrap detail"><a class="back" href="${localLink('projects.html')}">← All Projects</a><section class="section"><div class="eyebrow">${escapeHTML(p.category)}</div><h1>${escapeHTML(p.title)}</h1>${tags(p.tags)}<p>${escapeHTML(p.summary)}</p>${safeURL(p.image)?`<img class="detail-image" src="${escapeHTML(safeURL(p.image))}" alt="${escapeHTML(p.imageAlt||p.title)}">`:''}<h2>Overview</h2><p>${escapeHTML(p.overview)}</p>${p.contributions.length?`<h2>My Contribution</h2><ul>${p.contributions.map(x=>`<li>${escapeHTML(x)}</li>`).join('')}</ul>`:''}${p.results?`<h2>Results & Learnings</h2><p>${escapeHTML(p.results)}</p>`:''}<div class="actions">${external(p.repository,'View Code on GitHub','button primary')}${external(p.demo,'Watch Demo','button')}</div></section></main>`;}
const notesIntro='From the lab to the real world. A collection of moments, milestones and ideas along the way.';
function notesPage() {
  return `<main id="main">
    <div class="wrap">${heading('Field Notes',notesIntro)}</div>
    <div class="studio"><canvas aria-hidden="true"></canvas></div>
    <div class="wrap notebook">
      <div id="filters" role="group" aria-label="Filter by category" hidden></div>
      <div id="feed"><p class="empty">Loading field notes…</p></div>
    </div>
    <dialog id="gallery" aria-label="Photo viewer">
      <button class="close" aria-label="Close gallery">×</button><img alt="">
      <div><button id="prev" aria-label="Previous image">←</button><span></span><button id="next" aria-label="Next image">→</button></div>
    </dialog>
  </main>`;
}
async function loadPortfolio(){try{let data;if(draftMode){const draft=sessionStorage.getItem('portfolioDraft');if(draft)data=JSON.parse(draft);}if(!data){const response=await fetch('content.json',{cache:'no-cache'});if(!response.ok)throw new Error('Content unavailable');data=await response.json();}document.title=currentPage==='notes'?'Field Notes | '+data.profile.name:(currentPage==='home'?data.profile.name+' | '+data.profile.role:currentPage.charAt(0).toUpperCase()+currentPage.slice(1)+' | '+data.profile.name);document.querySelector('meta[name=description]').content=currentPage==='notes'?notesIntro:currentPage==='about'?data.profile.about[0]:data.profile.intro;const renderers={home,about,projects,contact,project,notes:notesPage};const content=(renderers[currentPage]||home)(data);document.getElementById('site').innerHTML=(draftMode?'<div class="preview-banner">Private draft preview. Changes are not published. <a href="editor.html">Back to editor</a></div>':'')+header(data.profile)+content+footer(data.profile);const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.nav');menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}});document.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>img.remove(),{once:true}));}catch(error){document.getElementById('site').innerHTML='<main id="main" class="wrap"><section class="section"><h1>Portfolio content could not load</h1><p>Please reload the page. For local preview, run a local web server as described in README.md.</p><a href="https://www.linkedin.com/in/souvik-roy57/">Find Souvik on LinkedIn</a></section></main>';console.error(error);}}
loadPortfolio().then(() => {
  if (currentPage==='notes') {
    import('./field-notes.js').catch(error=>{
      document.querySelector('#feed').textContent='Field notes could not load. Please refresh the page.';
      console.warn(error);
    });
  }
  if (document.querySelector('.handshake')) initContact();
  if (document.querySelector('.worksite')) {
    import('./worksite.js').catch(error => console.warn('Construction scene unavailable', error));
  }
  if (document.querySelector('.assembly')) {
    import('./assembly.js').catch(error => console.warn('Assembly animation unavailable', error));
    if ('IntersectionObserver' in window) {
      const reveal = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('revealed');
          reveal.unobserve(entry.target);
        }
      });
      document.querySelectorAll('.showcase').forEach(project => reveal.observe(project));
    }
  }
  if (currentPage==='about' && document.querySelector('.bio .timeline')) {
    import('./journey.js').catch(error=>console.warn('Timeline enhancements unavailable',error));
  }
  const crew = document.querySelector('.robot-crew');
  if (!crew) return;
  const canvas = crew.querySelector('canvas');
  canvas.style.background = 'url("assets/crew-still.webp") center / contain no-repeat';
  function fallback() {
    if (!canvas.isConnected) return;
    const picture = document.createElement('picture');
    picture.innerHTML = `<source media="(prefers-reduced-motion: reduce)" srcset="assets/crew-still.webp">
      <img src="assets/crew-loop.webp" width="465" height="300" style="display:block;width:100%;height:auto" alt="Two robots building the initials SR">`;
    canvas.replaceWith(picture);
  }
  canvas.addEventListener('webglcontextlost', fallback, {once:true});
  import('./robot-crew.js?v=crew3').catch(fallback);
});
