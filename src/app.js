import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { creerFeuille } from './feuille.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const petit = () => innerWidth < 901;

/* ---------- À modifier ici : statistiques Pinterest ----------
   Quand tu connais tes vues (Pinterest > Analytics), remplace les deux lignes.
   Exemple : nombre: '12 k', legende: 'vues sur Pinterest, sous le nom Ely_Design' */
const PINTEREST = { nombre: '11', legende: 'affiches épinglées sur Pinterest, sous le nom Ely_Design' };
$('#pin-nombre').textContent = PINTEREST.nombre; $('#pin-legende').textContent = PINTEREST.legende;

/* ---------- Outils : recto le nom, verso l'usage ---------- */
const OUTILS = [
  ['Kotlin', ['kotlin'], "Les applications N'ZUE et Brobro Space"], ['Android', ['android'], "N'ZUE et Brobro Space, pensées pour nos téléphones"],
  ['Jetpack Compose', ['jetpackcompose'], "Tous les écrans de N'ZUE et de Brobro Space"], ['Figma', ['figma'], "Les prototypes Sell'Ivoire et EnergiMed"],
  ['Django', ['django'], 'Le portail de concours et AGL'], ['Python', ['python'], "Le moteur du portail et d'AGL"],
  ['JavaScript', ['javascript'], 'Eco-Douahou, la météo, la liste de tâches'], ['React', ['react'], 'La plateforme de cours, reliée à une API Express'],
  ['HTML et CSS', ['html5', 'css3'], 'Tous mes sites, celui-ci compris'], ['Canva', ['canva'], 'Mes affiches pour la CCEE et les services de livraison'],
  ['Java, Spring Boot', ['java', 'spring'], 'En apprentissage, avec des projets personnels'], ['Git et GitHub', ['git', 'github'], "Tout mon code, et le travail en équipe"]
];
$('#tuiles').innerHTML = OUTILS.map(([n, l, u]) => `<li><button type="button" class="tuile" aria-pressed="false"><span class="face"><b>${l.map((x) => `<img src="assets/logos/${x}.svg" alt="" width="68" height="68" loading="lazy">`).join('')}</b>${n}</span><span class="dos">${u}</span></button></li>`).join('');
$$('.tuile').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));

/* ---------- Fenêtres ---------- */
let lenis;
const ouvrir = (d) => { d.showModal(); lenis?.stop(); document.documentElement.style.overflow = 'hidden'; };
$$('dialog').forEach((d) => {
  d.addEventListener('close', () => { lenis?.start(); document.documentElement.style.overflow = ''; if (d.id === 'prototype') $('.proto-cadre').innerHTML = ''; });
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-fermer]')) d.close(); });
});
const vis = $('#visionneuse'), affiches = $$('.aff img'); let rang = 0;
const montrer = (i) => { rang = (i + affiches.length) % affiches.length; const a = affiches[rang], im = $('img', vis); im.src = a.src; im.alt = a.alt; $('figcaption', vis).textContent = a.alt; };
$$('.aff').forEach((b, i) => b.addEventListener('click', () => { montrer(i); ouvrir(vis); }));
$('.avant').addEventListener('click', () => montrer(rang - 1)); $('.apres').addEventListener('click', () => montrer(rang + 1));
vis.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') montrer(rang - 1); if (e.key === 'ArrowRight') montrer(rang + 1); });
$$('[data-proto]').forEach((b) => b.addEventListener('click', () => {
  const d = $('#prototype'), url = b.dataset.proto;
  $('strong', d).textContent = b.dataset.nom; $('a', d).href = url;
  $('.proto-cadre').innerHTML = `<p>Le prototype se charge. Si rien ne s'affiche, utilisez « Ouvrir dans un onglet ».</p><iframe title="Prototype ${b.dataset.nom}" allowfullscreen src="https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(url)}"></iframe>`;
  ouvrir(d);
}));
/* Démo de N'ZUE : la liste suit la vidéo, chaque étape y ramène */
{
  const d = $('#film'), v = $('video', d), etapes = $$('[data-t]', d), pause = $('#film-pause');
  const suivre = () => { let k = 0; etapes.forEach((b, i) => { if (v.currentTime + 0.05 >= +b.dataset.t) k = i; }); etapes.forEach((b, i) => (i === k ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'))); };
  const lire = () => v.play().catch(() => {});
  $('#film-nzue').addEventListener('click', () => { ouvrir(d); v.currentTime = 0; suivre(); lire(); });
  etapes.forEach((b) => b.addEventListener('click', () => { v.currentTime = +b.dataset.t; suivre(); lire(); }));
  pause.addEventListener('click', () => (v.paused ? lire() : v.pause()));
  v.addEventListener('click', () => (v.paused ? lire() : v.pause()));
  v.addEventListener('timeupdate', suivre);
  v.addEventListener('play', () => { pause.textContent = 'Pause'; });
  v.addEventListener('pause', () => { pause.textContent = v.ended ? 'Revoir' : 'Reprendre'; });
  d.addEventListener('close', () => v.pause());
}
$('#demo-nzue').addEventListener('click', () => ouvrir($('#demande')));
$$('[data-copier]').forEach((b) => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('jeaneudesaka260@gmail.com'); b.textContent = 'Adresse copiée'; }
  catch { b.textContent = 'Copie impossible ici'; }
  setTimeout(() => { b.textContent = "Copier l'adresse"; }, 2200);
}));

/* ---------- Mise en scène ---------- */
const CARTES = [['eco', 1.58], ['sell1', 0.461], ['affiche-lundi', 0.8], ['portail', 1.58], ['brobro1', 0.462], ['affiche-moto', 0.8], ['agl', 1.58], ['energi1', 0.46], ['affiche-jardin', 0.915]]
  .map(([n, r]) => [`assets/img/${n}.webp`, r]);

/* Trace la tige du parcours à la bonne hauteur, en passant par chaque étape */
function tracerTige() {
  const z = $('.tige-zone'), w = z.clientWidth, h = z.clientHeight, m = petit(), x = m ? 18 : w / 2, a = m ? 0 : 24;
  const y = [0, ...$$('.parcours li').map((l) => l.offsetTop + l.offsetHeight / 2), h + 40];
  const px = (i) => x + (i % 2 ? -a : a); let d = `M${px(0)} ${y[0]}`;                      // la tige penche du côté opposé à la feuille
  for (let i = 1; i < y.length; i++) { const e = (y[i] - y[i - 1]) / 2.2, s = m ? (i % 2 ? 16 : -14) : 0; d += ` C${px(i - 1) + s} ${y[i - 1] + e} ${px(i) + s} ${y[i] - e} ${px(i)} ${y[i]}`; }
  $$('.tige path').forEach((p) => { p.setAttribute('d', d); p.setAttribute('pathLength', 1); }); $('.tige-trait').style.strokeDasharray = 1;
}

async function demarrer() {
  try { await Promise.race([Promise.all([document.fonts.load('900 90px Anybody', 'Recto'), document.fonts.load('500 40px "JetBrains Mono"', 'code')]), new Promise((r) => setTimeout(r, 2500))]); } catch { /* polices de secours */ }
  tracerTige(); addEventListener('resize', tracerTige);
  let f = null;
  if (!calme) try { f = creerFeuille($('#feuille'), CARTES); } catch { /* pas de WebGL : version simple */ }
  if (!f) { document.documentElement.classList.add('calme'); }

  if (!calme) {
    lenis = new Lenis({ lerp: 0.11, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => { lenis.raf(t * 1000); f?.dessiner(t * 1000); }); gsap.ticker.lagSmoothing(0);
  }

  /* La barre change de couleur selon la section, et s'efface quand on descend */
  const barre = $('.barre'), zones = $$('[data-ton]:not(.barre)'), plateau = $('.plateau'); let avant = 0, tonScene = 'clair';
  const suivre = () => {
    const y = scrollY; let ton = $('.scene').getBoundingClientRect().bottom > 40 ? tonScene : null;
    if (!ton) for (const z of zones) { const r = z.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) ton = z.dataset.ton; }
    if (ton) barre.dataset.ton = ton;
    barre.classList.toggle('cache', y > avant && y > innerHeight * 5); avant = y;
  };
  addEventListener('scroll', suivre, { passive: true }); suivre();
  if (calme) return;

  if (f) {
    const e = f.etat, m = petit();
    if (m) { e.y = 0.42; e.ech = 0.8; }
    // Entrée : la feuille tombe et se pose entre les deux moitiés du nom
    gsap.from(e, { y: 5, ry: -3.4, rz: 0.9, onde: 0.35, duration: 1.9, ease: 'power3.out' });
    gsap.from('.nom-g', { xPercent: 45, opacity: 0, duration: 1.3, delay: 0.35, ease: 'expo.out' });
    gsap.from('.nom-d', { xPercent: -45, opacity: 0, duration: 1.3, delay: 0.35, ease: 'expo.out' });

    if (!m) gsap.set('.pas', { yPercent: -50, y: 0 });
    const g = m ? 0 : -0.44, d = m ? 0 : 0.42, haut = m ? 0.95 : 0, taille = m ? 1 : 1.16;
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: '.scene', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
    const entre = (s, t) => tl.fromTo(s, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, t);
    const sort = (s, t) => tl.to(s, { autoAlpha: 0, y: -60, duration: 0.4, ease: 'power2.in' }, t);
    tl.to('.nom-g', { x: m ? '-115vw' : '-62vw', duration: 1 }, 0.1).to('.nom-d', { x: m ? '115vw' : '62vw', duration: 1 }, 0.1).to('.accroche', { autoAlpha: 0, y: 40, duration: 0.4 }, 0.05)
      .to(e, { x: g, y: haut, ry: 0.3, rx: -0.02, rz: 0.04, ech: taille, duration: 1, immediateRender: false }, 0.1);
    entre('.pas-d', 0.85); sort('.pas-d', 1.75);
    // On retourne la feuille
    tl.to(e, { roule: 1, duration: 0.5, ease: 'sine.in' }, 1.8).to(e, { roule: 0, duration: 0.6, ease: 'sine.out' }, 2.3)
      .to(e, { x: d, ry: Math.PI + 0.26, rz: -0.03, duration: 1.1 }, 1.8)
      .to(plateau, { backgroundColor: '#074d33', duration: 0.7, ease: 'none', onUpdate() { } }, 2.0);
    entre('.pas-g', 2.65); sort('.pas-g', 3.6);
    // On la découpe en feuille d'arbre, les projets poussent
    tl.to(e, { ry: Math.PI * 2 + 0.2, x: m ? 0 : 0.5, ech: m ? 0.72 : 0.84, duration: 1 }, 3.65)
      .to(plateau, { backgroundColor: '#ffd3c6', duration: 0.6, ease: 'none' }, 3.75)
      .to(e, { coupe: 1, duration: 0.6 }, 4.05).to(e, { pousse: 1, duration: 0.9, ease: 'back.out(1.3)' }, 4.25);
    entre('.pas-c', 4.4);
    tl.to(e, { part: 0.12, duration: 0.8, ease: 'none' }, 5.2);
    tl.eventCallback('onUpdate', () => { const t = tl.time(); tonScene = t > 2.3 && t < 4.05 ? 'sombre' : 'clair'; suivre(); });
  }

  /* Les grands titres s'élargissent en arrivant */
  $$('[data-large]').forEach((t) => gsap.fromTo(t, { fontStretch: '50%' }, { fontStretch: petit() ? '98%' : '104%', ease: 'none', scrollTrigger: { trigger: t, start: 'top 95%', end: 'top 25%', scrub: 0.4 } }));

  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    /* Les feuilles de projet s'empilent : celle du dessous recule, celle du dessus glisse */
    $$('.projet').forEach((p, i, tous) => {
      if (tous[i + 1]) gsap.to($$('.projet-texte,.projet-vue', p), { scale: 0.9, yPercent: -7, ease: 'none', scrollTrigger: { trigger: tous[i + 1], start: 'top bottom', end: 'top top', scrub: true } });
      const v = $('.ecran', p); if (v) gsap.from(v, { xPercent: i % 2 ? -22 : 22, rotation: i % 2 ? -7 : 7, ease: 'none', scrollTrigger: { trigger: p, start: 'top 90%', end: 'top top', scrub: true } });
    });
    /* Le mur d'affiches défile de côté */
    const rail = $('.rail');
    gsap.to(rail, { x: () => -(rail.scrollWidth - innerWidth), ease: 'none', scrollTrigger: { trigger: '.mur', pin: '.mur-cadre', start: 'top top', end: () => '+=' + (rail.scrollWidth - innerWidth), scrub: 0.5, invalidateOnRefresh: true } });
  });
  $$('.eventail,.phones').forEach((z) => {
    const [a, , c] = $$('.tel', z), st = { trigger: z, start: 'top 85%', end: 'top 25%', scrub: 0.5 };
    gsap.fromTo(a, { xPercent: 70, rotation: 0, yPercent: 0 }, { xPercent: 0, rotation: -7, yPercent: 5, ease: 'none', scrollTrigger: st });
    gsap.fromTo(c, { xPercent: -70, rotation: 0, yPercent: 0 }, { xPercent: 0, rotation: 7, yPercent: 5, ease: 'none', scrollTrigger: { ...st } });
  });
  /* Le portrait : le cadre pivote, le soleil se lève derrière */
  const lever = { trigger: '.cadre-photo', start: 'top 85%', end: 'top 20%', scrub: 0.5 };
  gsap.fromTo('.cadre-dos', { rotation: 6 }, { rotation: -7, ease: 'none', scrollTrigger: lever });
  gsap.from('.soleil', { yPercent: 85, scale: 0.7, ease: 'none', scrollTrigger: { ...lever } });
  gsap.from('.portrait', { yPercent: 14, ease: 'none', scrollTrigger: { ...lever } });
  /* Le parcours : la tige pousse, chaque étape ouvre sa feuille */
  gsap.fromTo('.tige-trait', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.tige-zone', start: 'top 62%', end: 'bottom 62%', scrub: 0.4 } });
  $$('.parcours li').forEach((li, i) => {
    const cote = !petit() && i % 2 ? -1 : 1, st = { trigger: li, start: 'center 66%', toggleActions: 'play none none reverse' };
    gsap.timeline({ scrollTrigger: st })
      .from($('.pousse', li), { scale: 0, rotation: cote * 70, duration: 0.9, ease: 'back.out(1.8)' })
      .from($('.date', li), { scale: 0.4, autoAlpha: 0, duration: 0.5, ease: 'back.out(2)' }, 0.15)
      .from($$('h3,p', li), { x: cote * 70, autoAlpha: 0, duration: 0.7, stagger: 0.09, ease: 'power3.out' }, 0.2);
  });
  /* Le compteur de N'ZUE tourne */
  const chiffres = $$('.rouleaux i'), fin = 3784, c = { v: 3120 };
  gsap.to(c, { v: fin, duration: 2.2, ease: 'power2.out', onUpdate: () => String(Math.round(c.v)).padStart(6, '0').split('').forEach((n, i) => { chiffres[i].textContent = n; }), scrollTrigger: { trigger: '.compteur', start: 'top 75%' } });
  addEventListener('load', () => ScrollTrigger.refresh()); ScrollTrigger.refresh();
}
demarrer();
