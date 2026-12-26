// La feuille : une page en 3D, une affiche au recto, du code au verso.
import {
  WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, MeshLambertMaterial, Mesh, Group,
  CanvasTexture, TextureLoader, SRGBColorSpace, FrontSide, BackSide, DoubleSide,
  HemisphereLight, DirectionalLight, MathUtils
} from 'three';

const L = 2.1, H = 2.97;                       // format A, comme une vraie feuille
const C = { vert: '#00a656', sapin: '#03251a', foret: '#074d33', menthe: '#cdf3da', pomme: '#8fdc6a', mangue: '#ffc52e', papier: '#fff3dc', corail: '#ff8364', lagune: '#1f3fb0', blanc: '#f7fff9' };
const RAYON = 1.578, ECART = 0.728;            // la feuille d'arbre : deux cercles qui se croisent

function toile(dessin) {
  const c = document.createElement('canvas');
  c.width = 1240; c.height = 1754;
  const x = c.getContext('2d');
  dessin(x, c.width, c.height, c.width / L);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function contour(x, w, h, s) {                 // tracé de la feuille d'arbre
  const a = Math.asin(1.4 / RAYON);
  x.beginPath();
  x.arc(w / 2 - ECART * s, h / 2, RAYON * s, -a, a);
  x.arc(w / 2 + ECART * s, h / 2, RAYON * s, Math.PI - a, Math.PI + a);
  x.closePath();
}
function nervures(x, w, h, s, n) {
  x.beginPath(); x.moveTo(w / 2, h / 2 - 1.4 * s); x.lineTo(w / 2, h / 2 + 1.4 * s);
  for (let i = 0; i < n; i++) {
    const y = h / 2 - 1.0 * s + (i * 2.05 * s) / (n - 1);
    for (const c of [-1, 1]) { x.moveTo(w / 2, y + 0.26 * s); x.quadraticCurveTo(w / 2 + c * 0.5 * s, y + 0.1 * s, w / 2 + c * 0.95 * s, y - 0.42 * s); }
  }
  x.stroke();
}
const recto = () => toile((x, w, h, s) => {
  x.fillStyle = C.papier; x.fillRect(0, 0, w, h);
  x.fillStyle = C.corail; x.beginPath(); x.arc(0, h, s * 0.98, 0, 7); x.fill();
  x.fillStyle = C.lagune; x.fillRect(w - s * 0.34, h * 0.52, s * 0.34, h * 0.26);
  x.fillStyle = C.mangue; x.beginPath(); x.arc(w * 0.7, h * 0.27, s * 0.56, 0, 7); x.fill();
  x.save(); contour(x, w, h, s); x.clip();
  x.fillStyle = C.foret; x.fillRect(0, 0, w / 2, h);
  x.fillStyle = '#12bd68'; x.fillRect(w / 2, 0, w / 2, h);
  x.strokeStyle = C.papier; x.lineWidth = 15; x.lineCap = 'round'; nervures(x, w, h, s, 7);
  x.restore();
  x.fillStyle = C.sapin; x.font = "900 92px Anybody"; x.textBaseline = 'alphabetic';
  x.fillText('Recto', 62, 142); x.textAlign = 'right'; x.fillText('Design', w - 62, h - 74);
});
const CODE = [
  ['// feuille.js', 0], ['const feuille = {', 1], ["  recto: 'design',", 2], ["  verso: 'code'", 2], ['};', 1], ['', 0],
  ['function pousser(idee) {', 1], ['  const ecran = dessiner(idee);', 1], ['  const appli = coder(ecran);', 1], ['  return tester(appli);', 3], ['}', 1], ['', 0],
  ['const projets = idees', 1], ['  .filter(utile)', 3], ['  .map(pousser);', 3], ['', 0], ['projets.forEach(montrer);', 1]
];
const verso = () => toile((x, w, h, s) => {
  x.fillStyle = C.sapin; x.fillRect(0, 0, w, h);
  x.save(); contour(x, w, h, s); x.clip(); x.fillStyle = C.foret; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#0b6a46'; x.lineWidth = 9; nervures(x, w, h, s, 7); x.restore();
  x.font = '500 47px "JetBrains Mono", monospace'; x.textBaseline = 'top';
  CODE.forEach(([t, k], i) => { x.fillStyle = [C.pomme, C.blanc, C.mangue, '#5fe3a1'][k]; x.fillText(t, 112, 262 + i * 73); });
  x.fillStyle = C.menthe; x.font = '900 92px Anybody'; x.textBaseline = 'alphabetic';
  x.fillText('Verso', 62, 142); x.textAlign = 'right'; x.fillText('Code', w - 62, h - 74);
});

export function creerFeuille(canvas, images) {
  const rendu = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  rendu.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new Scene(), camera = new PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.z = 9;
  scene.add(new HemisphereLight(0xffffff, 0xd9f2e2, 2.15));
  const soleil = new DirectionalLight(0xfffbe8, 1.7); soleil.position.set(-3, 4, 6); scene.add(soleil);

  const geo = new PlaneGeometry(L, H, 44, 62), base = geo.attributes.position.array.slice();
  const decoupe = { value: 0 };
  const matiere = (map, side) => {
    const m = new MeshLambertMaterial({ map, side });
    m.onBeforeCompile = (s) => {
      s.uniforms.uDecoupe = decoupe;
      s.vertexShader = 'varying vec2 vF;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvF = (uv - .5) * vec2(' + L.toFixed(2) + ',' + H.toFixed(2) + ');');
      s.fragmentShader = 'uniform float uDecoupe; varying vec2 vF;\n' + s.fragmentShader.replace('#include <map_fragment>',
        'if (length(vec2(abs(vF.x) + ' + ECART + ', vF.y)) - ' + RAYON + ' > mix(.78, 0., uDecoupe)) discard;\n#include <map_fragment>');
    };
    return m;
  };
  const dos = verso(); dos.repeat.x = -1; dos.offset.x = 1;
  const feuille = new Group();
  feuille.add(new Mesh(geo, matiere(recto(), FrontSide)), new Mesh(geo, matiere(dos, BackSide)));
  scene.add(feuille);

  // Les projets qui poussent autour de la feuille
  const ronde = new Group(); scene.add(ronde);
  const charge = new TextureLoader();
  const cartes = images.map(([src, r], i) => {
    const h = r > 1 ? 1.05 : 1.7, g = new PlaneGeometry(h * r, h, 14, 1), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) p.setZ(k, -0.12 * p.getX(k) ** 2);
    g.computeVertexNormals();
    const t = charge.load(src); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
    const m = new Mesh(g, new MeshLambertMaterial({ map: t, side: DoubleSide }));
    m.userData = { a: (i / images.length) * Math.PI * 2, y: ((i % 3) - 1) * 0.95 };
    ronde.add(m); return m;
  });

  // État piloté par le défilement
  const e = { x: 0, y: 0.1, ry: -0.24, rx: 0.06, rz: -0.07, ech: 1, onde: 0.1, roule: 0, coupe: 0, pousse: 0, part: 0 };
  const souris = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', (ev) => { souris.x = ev.clientX / innerWidth - 0.5; souris.y = ev.clientY / innerHeight - 0.5; }, { passive: true });

  let large = 1, visible = true, unite = 1;
  function taille() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    rendu.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    large = 2 * camera.position.z * Math.tan(MathUtils.degToRad(16)) * camera.aspect;      // largeur visible, en unités 3D
    unite = w < 901 ? Math.min(0.86, large / 3.1) : Math.min(1.24, large / 8.1);
  }
  addEventListener('resize', taille); taille();
  new IntersectionObserver(([o]) => { visible = o.isIntersecting; }).observe(canvas);

  function dessiner(ms) {
    if (!visible) return;
    const t = ms / 1000, p = geo.attributes.position, a = p.array;
    souris.sx += (souris.x - souris.sx) * 0.06; souris.sy += (souris.y - souris.sy) * 0.06;
    const k = e.roule * 1.15;
    for (let i = 0; i < a.length; i += 3) {
      const x = base[i], y = base[i + 1];
      let z = Math.sin(x * 1.5 + y * 1.1 + t * 1.25) * e.onde + Math.sin(y * 2.1 - t * 0.9) * e.onde * 0.5;
      z += (x * 0.16 - y * 0.1) * (x * 0.16 - y * 0.1) * 1.6;                              // un léger galbe de papier
      const d = (y + x * 0.35) * k;                                                        // enroulement pendant le retournement
      a[i] = x; a[i + 1] = k ? Math.sin(d) / k - x * 0.35 : y; a[i + 2] = z + (k ? (1 - Math.cos(d)) / k : 0);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
    decoupe.value = e.coupe;
    feuille.position.set(e.x * large * 0.5, e.y, 0);
    feuille.rotation.set(e.rx + souris.sy * 0.35, e.ry + souris.sx * 0.55, e.rz + Math.sin(t * 0.6) * 0.02);
    feuille.scale.setScalar(unite * e.ech);
    ronde.position.copy(feuille.position); ronde.rotation.y = t * 0.16 + e.pousse * 1.4; ronde.rotation.x = 0.12 + souris.sy * 0.2;
    ronde.visible = e.pousse > 0.002;
    if (ronde.visible) for (const c of cartes) {
      const r = (0.4 + 1.5 * e.pousse + e.part * 3) * unite, { a: an, y } = c.userData, tour = ronde.rotation.y;
      c.position.set(Math.sin(an) * r, y * e.pousse * unite, Math.cos(an) * r); c.rotation.y = Math.sin(an + tour) * 0.55 - tour;
      c.scale.setScalar(Math.max(0.001, e.pousse * 0.66 * unite));
    }
    rendu.render(scene, camera);
  }
  return { etat: e, dessiner, taille };
}
