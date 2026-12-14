(function(){
'use strict';
const $ = (q, c) => (c || document).querySelector(q);
const $$ = (q, c) => Array.from((c || document).querySelectorAll(q));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
function el(tag, attrs, parent, text){ const e = document.createElementNS(NS, tag); for(const k in (attrs || {})) e.setAttribute(k, attrs[k]); if(text != null) e.textContent = text; if(parent) parent.appendChild(e); return e; }
function h(tag, cls, html, parent){ const e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; if(parent) parent.appendChild(e); return e; }
function later(s, ms, fn){ (s._timers = s._timers || []).push(setTimeout(fn, REDUCED ? 0 : ms)); }
function stopAll(s){ (s._timers || []).forEach(clearTimeout); s._timers = []; (s._jobs || []).forEach(j => j.dead = true); s._jobs = []; }
function tween(s, o){
  const job = { dead:false }; (s._jobs = s._jobs || []).push(job);
  const dur = REDUCED ? 0 : (o.dur || 800), t0 = performance.now() + (REDUCED ? 0 : (o.delay || 0));
  function f(now){ if(job.dead) return; if(now < t0){ requestAnimationFrame(f); return; }
    const p = dur ? clamp((now - t0) / dur, 0, 1) : 1; o.update((o.ease || easeOut)(p)); if(p < 1) requestAnimationFrame(f); }
  requestAnimationFrame(f);
}
const fmtInt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const fmtDec = (n, d) => d ? n.toFixed(d).replace('.', ',') : fmtInt(n);
const eur = n => fmtInt(n) + ' €';
const tip = $('#tip');
function showTip(html, x, y){ tip.innerHTML = html; tip.classList.add('show'); const r = tip.getBoundingClientRect();
  tip.style.left = clamp(x + 16, 8, innerWidth - r.width - 8) + 'px'; tip.style.top = clamp(y + 16, 8, innerHeight - r.height - 8) + 'px'; }
function hideTip(){ tip.classList.remove('show'); }
function countAll(s, delay){
  $$('.cnt', s).forEach(function(n, i){
    const to = +n.dataset.to, d = +n.dataset.dec || 0;
    n.textContent = fmtDec(0, d);
    tween(s, { dur:1500, delay:(delay || 300) + i * 200, update:e => { n.textContent = fmtDec(to * e, d); } });
  });
}
function countSet(s){ $$('.cnt', s).forEach(n => { n.textContent = fmtDec(+n.dataset.to, +n.dataset.dec || 0); }); }

/* =========================================================
   DATOS · paquete GECA Atlas IP (noviembre de 2026)
   ========================================================= */
const ICONS = {
  leg:'<circle cx="8" cy="6" r="3"/><path d="M3 21v-5a5 5 0 0 1 10 0v5"/><circle cx="17" cy="10" r="2.2"/><path d="M13.5 21v-3.5a3.5 3.5 0 0 1 7 0V21"/>',
  bar:'<path d="M3 21V9l5-3 5 3v12M13 21V5h8v16M2 21h20"/><path d="M6 12h4M6 16h4M16 9h2M16 13h2M16 17h2"/>',
  est:'<ellipse cx="12" cy="9" rx="9" ry="4"/><path d="M3 9v6c0 2.2 4 4 9 4s9-1.8 9-4V9"/><path d="M8 18.6V13M16 18.6V13"/>',
  pre:'<path d="M6 3h12l-1.5 17a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1z"/><path d="M6.5 8h11"/>',
  hog:'<rect x="2.5" y="5" width="19" height="13" rx="1.5"/><path d="M8 21h8M9 2l3 3 3-3"/>',
  dig:'<rect x="6.5" y="2" width="11" height="20" rx="2"/><path d="M10.5 18.5h3"/>',
  can:'<circle cx="12" cy="12" r="9"/><path d="M12 7.5l3.8 2.8-1.5 4.5H9.7l-1.5-4.5z"/><path d="M12 7.5V3M15.8 10.3l4.3-1.4M14.3 14.8l2.7 3.8M9.7 14.8 7 18.6M8.2 10.3 3.9 8.9"/>',
  fem:'<circle cx="12" cy="7" r="3.5"/><path d="M15.2 5.2c2.2.6 3.2 2.8 2.4 5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/>',
  pen:'<path d="M5 22V3"/><path d="M5 4h12l-2.5 4L17 12H5"/>',
  via:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 2.6 4 5.6 4 9s-1.2 6.4-4 9c-2.8-2.6-4-5.6-4-9s1.2-6.4 4-9z"/>',
  inc:'<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  sim:'<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.5-4.2 6.1-.8z"/>'
};
/* rv / ac = puesto de prioridad comercial; eRv / eAc = € de cada 100.000 €; pRv / pAc = € pendientes de desarrollar */
const TRIBES = [
  { id:'leg', n:'Familias y legado', s:'Legado', c:'#A98CE4', rv:5, ac:6, eRv:9100, eAc:8320, pRv:1820, pAc:1660,
    mo:'Transmitir identidad y compartir el club en familia.' },
  { id:'bar', n:'Barrio y proximidad', s:'Barrio', c:'#E36B50', rv:1, ac:10, eRv:10280, eAc:7740, pRv:1030, pAc:1550,
    mo:'Vivir la pertenencia al territorio.' },
  { id:'est', n:'Estadio y abonados', s:'Estadio', c:'#E4AF53', rv:4, ac:4, eRv:9210, eAc:8800, pRv:1840, pAc:1760,
    mo:'Disfrutar el partido en directo y mantener el vínculo.' },
  { id:'pre', n:'Previa social y hostelería', s:'Previa', c:'#54A78B', rv:2, ac:9, eRv:9740, eAc:8120, pRv:970, pAc:810,
    mo:'Compartir el ritual antes y durante el partido.' },
  { id:'hog', n:'Audiovisual en el hogar', s:'Hogar', c:'#7197DB', rv:6, ac:5, eRv:8560, eAc:8800, pRv:1710, pAc:1760,
    mo:'Seguir el club desde casa, en horarios flexibles.' },
  { id:'dig', n:'Digitales y multipantalla', s:'Digital', c:'#D779AB', rv:3, ac:3, eRv:9640, eAc:9190, pRv:960, pAc:920,
    mo:'Participar y descubrir contenido en pantallas y redes.' },
  { id:'can', n:'Jóvenes, cantera y familias formativas', s:'Cantera', c:'#6BB85D', rv:8, ac:1, eRv:7920, eAc:9670, pRv:1580, pAc:0,
    mo:'Formarse, jugar y acompañar a jóvenes futbolistas.' },
  { id:'fem', n:'Fútbol femenino y aficionadas', s:'Femenino', c:'#C36493', rv:11, ac:7, eRv:6960, eAc:8320, pRv:2780, pAc:1660,
    mo:'Seguir el fútbol femenino y a sus referentes.' },
  { id:'pen', n:'Peñas y comunidades organizadas', s:'Peñas', c:'#7797A2', rv:9, ac:2, eRv:7490, eAc:9280, pRv:2250, pAc:930,
    mo:'Organizarse y compartir pertenencia con otros aficionados.' },
  { id:'via', n:'Viajeros e internacionales', s:'Viajeros', c:'#B28B58', rv:10, ac:8, eRv:7070, eAc:8220, pRv:2830, pAc:1640,
    mo:'Mantener el vínculo a distancia y viajar.' },
  { id:'inc', n:'Inclusión y propósito comunitario', s:'Inclusión', c:'#9C83BC', rv:12, ac:11, eRv:6000, eAc:7350, pRv:3000, pAc:2200,
    mo:'Participar en experiencias deportivas accesibles e inclusivas.' },
  { id:'sim', n:'Simpatizantes secundarios', s:'Simpatizantes', c:'#7B8597', rv:7, ac:12, eRv:8030, eAc:6190, pRv:2410, pAc:1860,
    mo:'Seguir al club como segunda preferencia o por simpatía.' }
];
const TB = {}; TRIBES.forEach(t => TB[t.id] = t);
const TBN = {}; TRIBES.forEach(t => TBN[t.n] = t);
const icon = (id, cls) => '<svg viewBox="0 0 24 24"' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true">' + ICONS[id] + '</svg>';

/* Canal principal de cada tribu (mapa de calor original) */
const MAIN = {
  rv:{ leg:'com', bar:'com', est:'est', pre:'com', hog:'tv', dig:'ig', can:'can', fem:'yt', pen:'pen', via:'x', inc:'can', sim:'ig' },
  ac:{ leg:'web', bar:'est', est:'est', pre:'est', hog:'yt', dig:'tt', can:'can', fem:'yt', pen:'pen', via:'pen', inc:'can', sim:'ig' }
};
const BINS = [ ['com','Comercios y hostelería'], ['est','Estadio y eventos'], ['ig','Instagram'], ['tt','TikTok'], ['yt','YouTube y OTT'],
  ['tv','Televisión'], ['pen','Peñas'], ['can','Cantera y fundación'], ['web','Web oficial'], ['x','X'] ];

/* Canales e inversión (escenario de 100.000 € por club) */
const CH = {
  ig:  { n:'Instagram', g:'dig' }, com:{ n:'Comercios y hostelería', g:'com' }, yt:{ n:'YouTube y OTT', g:'dig' },
  est: { n:'Estadio y eventos', g:'com' }, web:{ n:'Web y comunicación directa', g:'own' }, tv:{ n:'Televisión', g:'tv' },
  can: { n:'Cantera y fundación', g:'com' }, pen:{ n:'Peñas y asociaciones', g:'com' }, tt:{ n:'TikTok', g:'dig' },
  fb:  { n:'Facebook', g:'dig' }, x:{ n:'X', g:'dig' }, pod:{ n:'Pódcast', g:'dig' }
};
const SPEND = {
  rv:{ ig:19240, com:14560, yt:11580, est:10610, web:9740, tv:8530, can:8350, pen:6950, tt:4500, fb:3200, x:1640, pod:1100 },
  ac:{ yt:18380, est:16760, pen:15040, web:12010, ig:9130, can:8520, tv:7140, tt:5830, com:2440, fb:2110, pod:1500, x:1140 }
};
const GCOL = { dig:'var(--g-dig)', tv:'var(--g-tv)', com:'var(--g-com)', own:'var(--g-own)' };
const BYTRIBE = {
  rv:[ ['ig', [['dig',4820],['sim',4010],['leg',2730],['fem',2090],['bar',2060],['pre',1950],['can',1580]]],
       ['com',[['bar',5140],['pre',4870],['leg',4550]]],
       ['yt', [['fem',3480],['can',2380],['via',2120],['hog',2060],['dig',1540]]] ],
  ac:[ ['yt', [['fem',4160],['hog',3520],['can',2900],['via',2470],['inc',2200],['leg',1660],['dig',1470]]],
       ['est',[['est',4400],['pre',4060],['bar',3870],['fem',2500],['can',1930]]],
       ['pen',[['pen',4640],['via',4110],['leg',2500],['bar',2320],['inc',1470]]] ]
};
const GROUPS = {
  rv:[ ['dig','Grandes plataformas digitales',41260], ['tv','Televisión',8530], ['com','Comunidad y presencial',40470], ['own','Canales propios',9740] ],
  ac:[ ['dig','Grandes plataformas digitales',38090], ['tv','Televisión',7140], ['com','Comunidad y presencial',42760], ['own','Canales propios',12010] ]
};

/* Tribus prioritarias, de cerca */
const CLOSE = {
  rv:[
    { t:'bar', rk:1, prof:'Aficionados que unen el club a su identidad territorial y a las rutinas cercanas al estadio.', ev:'Más de 300 banderas en balcones durante la campaña de Mahou.', main:'Comercios y hostelería', sec:['Estadio y eventos'] },
    { t:'pre', rk:2, prof:'Aficionados que ven los partidos y socializan en bares, locales y espacio público.', ev:'Mahou: 16 locales de hostelería y 33 puntos de alimentación. 3.527 unidades vendidas en 24 horas.', main:'Comercios y hostelería', sec:['Estadio y eventos'] },
    { t:'dig', rk:3, prof:'Comunidades que interactúan con publicaciones, vídeo corto y contenidos audiovisuales.', ev:'Instagram del Rayo: 409.818 seguidores y un 1,30% de interacción por publicación.', main:'Instagram', sec:['TikTok'] }
  ],
  ac:[
    { t:'can', rk:1, prof:'Jugadores y familias de fútbol base, cantera y abonos juveniles.', ev:'AC CUP 2026: 6.500 jugadores y 477 equipos. Programa Gazte: 4.555 solicitudes.', main:'Cantera y fundación', sec:['YouTube y OTT'] },
    { t:'pen', rk:2, prof:'Colectivos registrados y agrupaciones con actividades y relación continuada con el club.', ev:'458 peñas y 16.332 peñistas registrados en el portal oficial.', main:'Peñas y asociaciones', sec:['Web oficial'] },
    { t:'dig', rk:3, prof:'Comunidades que interactúan con publicaciones, vídeo corto y contenidos audiovisuales.', ev:'20.928.064 seguimientos acumulados en las redes del club (12 de octubre de 2026).', main:'TikTok', sec:['Instagram'] }
  ]
};

/* Acciones comerciales: nota 0-10 y tribus a las que hablan */
const FORMATS = {
  rv:[ ['Relatos de identidad y legado',9.1,['leg','bar']], ['Promoción con comercios locales',9.0,['bar','pre']], ['Previa, entrevistas y postpartido',8.3,['hog','dig']],
       ['Experiencia de partido',8.3,['est','pre']], ['Vídeo corto y contenido social',8.0,['dig','sim']], ['Fútbol base y formativo',7.4,['can','fem']],
       ['Peñas y encuentros de comunidad',6.7,['pen','via']], ['Propósito e inclusión',5.4,['inc']] ],
  ac:[ ['Previa, entrevistas y postpartido',9.1,['hog','dig']], ['Peñas y encuentros de comunidad',9.1,['pen','via']], ['Fútbol base y formativo',9.0,['can','fem']],
       ['Experiencia de partido',8.7,['est','pre']], ['Promoción con comercios locales',8.3,['bar','pre']], ['Vídeo corto y contenido social',8.0,['dig','sim']],
       ['Relatos de identidad y legado',8.0,['leg','bar']], ['Propósito e inclusión',7.4,['inc']] ]
};

/* Indicadores de la nota: [nombre, peso %, Rayo, Athletic, grupo] */
const IND = [
  ['g-rv','Gana el Rayo'],
  ['Impulso',8,80,50,'rv'], ['Intensidad',8,80,60,'rv'],
  ['g-ac','Gana el Athletic'],
  ['Viajabilidad',14,66.25,79,'ac'], ['Huella de comunidad',10,60,90,'ac'], ['Viralidad',8,50,75,'ac'], ['Valor de marca',7,70,85,'ac'], ['Confianza de la evidencia',7,50,55,'ac'],
  ['g-eq','Empatan'],
  ['Interés',12,75,75,'eq'], ['Estructura de tribus',8,55,55,'eq'], ['Recomendación boca a boca',7,50,50,'eq'], ['Afinidad con marcas',6,60,60,'eq'], ['Longevidad',5,90,90,'eq']
];

/* Ranking de mercados por viajabilidad (sin España) · [país, puesto, índice, prioritario] */
const MK = {
  rv:[ ['Reino Unido',2,57,1], ['Alemania',2,57,1], ['Italia',3,43,1], ['Argentina',3,43], ['Cuba',3,43], ['Brasil',4,14], ['Canadá',4,14], ['Estados Unidos',4,14], ['México',4,14] ],
  ac:[ ['Francia',1,100,1], ['Italia',2,57,1], ['Estados Unidos',2,57,1], ['México',2,57], ['Reino Unido',2,57], ['Australia',3,43], ['Corea del Sur',3,43], ['Brasil',4,14], ['Canadá',4,14] ]
};

/* Voces */
const VOICES = {
  rv:[ ['Álvaro Casares','Creador de contenido local','Vídeo de identidad rayista y comercios',['Instagram','YouTube']],
       ['Pasión por el Rayo / En Clave de Franja','Medio y pódcast','Entrevista o previa patrocinada',['Pódcast']],
       ['Unión Rayo','Medio especializado','Tertulia de identidad y viajes',['Pódcast','Web']],
       ['Matagigantes','Medio independiente','Historias de barrio',['Web']],
       ['Rayo Vallecano Italian Fan Club','Comunidad internacional','Testimonios traducidos',['Peñas']] ],
  ac:[ ['Hadi Anani / Proyecto Hadi','Creador y periodista deportivo','Análisis de la cantera y su evolución',['YouTube']],
       ['Senén Morán','Creador de contenido deportivo','Pieza sobre la experiencia de día de partido',['Instagram','TikTok','YouTube']],
       ['Kevin Doyle / Cortando el Bacalao','Presentador y pódcast','Postpartido patrocinado',['Pódcast']],
       ['Markel Francia / La Gabarra','Presentador y tertulia','Sección de comunidad y análisis',['Pódcast']],
       ['Leones Italianos','Peña oficial','Piloto de historias internacionales',['Peñas']] ]
};

/* Marcas afines por tribu */
const BFIT = {
  rv:[ ['bar','Retail y consumo de proximidad','UTV en la señal nacional','<em>Sin marca del sector</em>'],
       ['pre','Restauración y hostelería','UTV, más activación en hostelería con acuerdo aparte','Mahou, ya activa en hostelería y puntos de venta'],
       ['dig','Entretenimiento y contenido digital','UTV, más extensión en redes y YouTube con acuerdo aparte','<em>Sin marca del sector</em>'],
       ['hog','Hogar, tecnología y conectividad','UTV en la señal nacional','DIGI, patrocinador actual'],
       ['via','Turismo y viajes internacionales','UTV internacional, si se puede insertar por país','<em>Sin marca del sector</em>'] ],
  ac:[ ['can','Salud, educación y deporte base','UTV, más extensión en cantera con acuerdo aparte','IMQ, que ya colabora con el club'],
       ['pen','Viajes, fidelización y turismo','UTV internacional, si se puede insertar por país','Vueling, BCD Sports y B travel'],
       ['dig','Tecnología de consumo y plataformas','UTV. Athletic Play se contrata aparte','<em>Ninguna identificada</em>'],
       ['est','Movilidad urbana y servicios de ciudad','UTV en San Mamés','Cabify, vinculada al club'],
       ['leg','Banca, seguros y servicios familiares','UTV en San Mamés','Kutxabank, en la camiseta'] ]
};

/* Marcas presentes: zona → [marca, detalle, histórico] */
const ZONES = ['Equipaciones','Estadio','Prensa y contenidos','Activaciones','Institucional'];
const BRANDS = {
  rv:[ [['DIGI','camiseta'],['Umbro','equipación y entrenamiento']], [], [['Bravo','noticia de patrocinio'],['Mahou','contenido en redes']],
       [['Mahou','exterior, puntos de venta y producto']], [['DIGI',''],['Bravo','']] ],
  ac:[ [['Kutxabank','camiseta'],['Castore','equipaciones'],['DIGI','camiseta'],['Vueling','camiseta'],['Kosner','camiseta'],['Cabify','equipaciones'],['Griffin Core Solutions','pantalón'],['Mirai','pantalón']],
       [['Cabify','soportes'],['Monster Energy','soportes'],['Vueling','lona central',1]],
       [['Mirai','noticia de patrocinio'],['Vueling','micrófonos y entrevistas',1]],
       [['Kutxabank','activación comercial'],['Vueling','activación exterior'],['Cabify','experiencia de partido'],['Petronor','proyecto comunitario']],
       [['Coca-Cola',''],['IMQ',''],['BCD Sports','proveedor oficial'],['B travel','']] ]
};

/* Redes */
const SOCIAL = [
  { n:'Instagram', s:'Del 25 de mayo al 14 de agosto de 2026. Misma fuente para los dos clubes (Fanpage Karma).', d:[
    { lb:'Seguidores', r:[409818], a:[1701239] },
    { lb:'Publicaciones en el periodo', r:[152], a:[595] },
    { lb:'Interacción por publicación', r:[1.30,'%',2], a:[0.53,'%',2], win:'r', wl:'1º de los dos' } ] },
  { n:'TikTok', s:'Mismo periodo y misma fuente.', d:[
    { lb:'Seguidores', r:[969800], a:[10600000] },
    { lb:'Publicaciones en el periodo', r:[1], a:[146] } ] },
  { n:'YouTube y vídeo', s:'Fechas y alcances distintos: sirve de referencia, no de ranking.', d:[
    { lb:'Suscriptores en YouTube', sub:'Rayo: canal @rayovallecanotv. Athletic: cuentas del club sumadas.', r:[30500], a:[957240] },
    { lb:'Plataforma de vídeo del club', rt:'RVM TV: videoteca web', at:'Athletic Play: más de 400 contenidos y 200 horas' } ] },
  { n:'Conversación', s:'Cuatro semanas, del 28 de septiembre al 25 de octubre de 2026.', d:[
    { lb:'Interacciones por cada mil seguidores', r:[179], a:[11], win:'r', rn:'1º de LaLiga', an:'15º' },
    { lb:'La activación con más resultado', rt:'Mahou: más de 3 millones de impresiones', at:'Nico Williams: 65 millones de visualizaciones en un día' } ] }
];
const TVA = [
  { n:'Audiencia media', s:'Por partido. Cuántas personas, de media, están viendo el partido en cada momento. Temporada 2026/27, primeras siete jornadas, televisión de pago.', d:[
    { lb:'Espectadores de media', r:[359571], a:[370667], rn:'3,9% de cuota', an:'4,3% de cuota' } ] },
  { n:'Espectadores únicos', s:'Por partido. Cuántas personas distintas ven al menos una parte de cada partido.', d:[
    { lb:'Temporada 2025/26, primera vuelta', r:[625000], a:[665000] },
    { lb:'Temporada 2024/25 completa', r:[764000], a:[686000], win:'r' } ] },
  { n:'Personas distintas', s:'Cuántas personas distintas vieron al club en la primera vuelta de la temporada 2025/26.', d:[
    { lb:'Personas alcanzadas', r:[4642000], a:[4553000], win:'r' } ] },
  { n:'Partido más visto', s:'De local, en LaLiga. Audiencia media del partido en casa con más espectadores.', d:[
    { lb:'Espectadores de media', r:[1078000], a:[895000], rn:'contra el Barcelona', an:'contra el Real Madrid', win:'r' } ] }
];

/* =========================================================
   LIENZO DE PUNTOS (portada y cierre)
   ========================================================= */
function Crowd(canvas, seed){
  const ctx = canvas.getContext('2d');
  let W, H, dpr, dots = [], raf = 0, t0 = 0;
  function rnd(){ seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  function build(){
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr;
    const land = W / H > 1;
    const rx0 = land ? W * .5 : W * .04, rx1 = land ? W * .97 : W * .96, ry0 = land ? H * .08 : H * .05, ry1 = land ? H * .94 : H * .52;
    const rw = rx1 - rx0, rh = ry1 - ry0;
    const N = Math.round(clamp(W * H / 1000, 600, 1900));
    const cols = land ? 4 : 4, rows = 3;
    const sp = Math.min(rw / cols, rh / rows) * .3 / Math.sqrt(N / 12 * .3);
    dots = [];
    TRIBES.forEach(function(t, i){
      const cx = rx0 + rw * ((i % cols) + .5 + (rnd() - .5) * .35) / cols, cy = ry0 + rh * (Math.floor(i / cols) + .5 + (rnd() - .5) * .3) / rows;
      const n = Math.round(N / 12 * (t.eRv + t.eAc) / 17000);
      for(let j = 0; j < n; j++){
        const rr = sp * Math.sqrt(j + .5), a = j * 2.39996;
        dots.push({ c:t.c, hx:rnd() * W, hy:rnd() * H, x:cx + rr * Math.cos(a), y:cy + rr * Math.sin(a), d:.6 + rnd() * 1.1, ph:rnd() * 6.28 });
      }
    });
  }
  function draw(now){
    const t = (now - t0) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const r = W > 900 ? 2.6 : 2;
    for(let i = 0; i < dots.length; i++){
      const d = dots[i];
      const q = REDUCED ? 1 : easeIO(clamp((t - d.d) / 1.9, 0, 1));
      const x = d.hx + (d.x - d.hx) * q + Math.sin(t * .7 + d.ph) * 2, y = d.hy + (d.y - d.hy) * q + Math.cos(t * .6 + d.ph) * 2;
      ctx.globalAlpha = .3 + .65 * q;
      ctx.fillStyle = q > .3 ? d.c : '#F3F0E8';
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  }
  return { start(){ build(); t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }, stop(){ cancelAnimationFrame(raf); } };
}

/* =========================================================
   ESCENAS
   ========================================================= */
const SCENES = {};
SCENES.cover = { enter(s){ s._c = s._c || Crowd($('canvas', s), 11); s._c.start(); }, leave(s){ s._c && s._c.stop(); } };
SCENES.close = { enter(s){ s._c = s._c || Crowd($('canvas', s), 29); s._c.start(); }, leave(s){ s._c && s._c.stop(); } };

const CHAPTERS = ['Inicio', 'Valoración de la IP', 'Viajabilidad', 'Tribus', 'Cómo hablarles', 'Inversión', 'Voces y marcas', 'Redes y audiencias', 'Propuesta', 'Conclusión'];
const CH_SUB = ['', 'La nota de cada IP y los doce indicadores que la forman.', 'Hasta dónde puede viajar cada IP y en qué países.', 'Quiénes forman la afición y a quién activar primero.',
  'Qué acciones y qué canales conectan con cada tribu.', 'Cómo repartiríamos 100.000 € en promoción.', 'Quién debería contarlo y qué marcas encajan.', 'La comunidad en redes y la audiencia en televisión.', 'Una propuesta distinta para cada IP.', 'Qué IP es más fuerte, y por qué.'];
SCENES.index = {
  build(s){
    const ol = $('#idx', s); if(ol._built) return; ol._built = true;
    CHAPTERS.slice(1).forEach(function(c, i){
      const li = h('li', null, '<button type="button" data-go="' + (i + 1) + '"><span class="n">0' + (i + 1) + '</span><span class="t">' + c + '</span><span class="s">' + CH_SUB[i + 1] + '</span></button>', ol);
      li.style.setProperty('--d', (300 + i * 90) + 'ms');
    });
    $$('[data-go]', ol).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); goChapter(+b.dataset.go); }));
  }
};

SCENES.score = {
  enter(s, o){ if(o.instant) countSet(s); else countAll(s, 500); }
};

SCENES.indic = {
  build(s){
    const box = $('#bf', s); if(box._built) return; box._built = true;
    h('span', null, '<span class="club rv" style="font-size:var(--f-body)"><i class="crest rv"></i>Rayo</span>', box).style.cssText = 'display:flex;justify-content:flex-end;padding-bottom:.5rem';
    h('span', null, '<span style="font-size:var(--f-small);font-weight:800;color:var(--ink-2)">Indicador · peso en la nota</span>', box).style.cssText = 'text-align:center;padding-bottom:.5rem;align-self:end';
    h('span', null, '<span class="club ac" style="font-size:var(--f-body)"><i class="crest ac"></i>Athletic</span>', box).style.cssText = 'padding-bottom:.5rem';
    let k = 0;
    IND.forEach(function(r){
      if(r[0].indexOf('g-') === 0){ h('div', 'gh ' + r[0], r[1], box); return; }
      const row = h('div', 'row w-' + r[4], null, box);
      const d = (k++ * 60) + 'ms';
      h('span', 'l', '<span class="vv num">' + fmtDec(r[2], 0) + '</span><span class="bar" style="--w:' + r[2] + ';--d:' + d + '"></span>', row);
      h('span', 'c', r[0] + '<small>' + r[1] + '%</small>', row);
      h('span', 'r', '<span class="bar" style="--w:' + r[3] + ';--d:' + d + '"></span><span class="vv num">' + fmtDec(r[3], 0) + '</span>', row);
    });
  }
};

SCENES.travel = {
  step(s, k, o){ if(k >= 1){ if(o.instant || s._counted) countSet(s); else { s._counted = true; countAll(s, 200); } } else { s._counted = false; $$('.cnt', s).forEach(n => n.textContent = '0'); } },
  enter(s){ s._counted = false; }
};

SCENES.markets = {
  build(s){
    const box = $('#mk', s); if(box._built) return; box._built = true;
    ['rv','ac'].forEach(function(k){
      const col = h('div', k, '<span class="club ' + k + '"><i class="crest ' + k + '"></i>' + (k === 'rv' ? 'Rayo Vallecano' : 'Athletic Club') + '</span>', box);
      MK[k].forEach(function(m, i){
        h('div', 'mr' + (m[3] ? ' pl' : ''), '<span class="rk num">' + m[1] + 'º</span><span class="nm">' + m[0] + '</span><span class="tr"><i style="--w:' + m[2] + ';--d:' + (200 + i * 80) + 'ms"></i></span><span class="v num">' + m[2] + '</span><span class="tg">' + (m[3] ? 'Prioritario' : '') + '</span>', col);
      });
    });
  }
};

SCENES.target = {
  build(s){
    const line = $('#tgLine', s); if(line._built) return; line._built = true;
    const txt = line.textContent; line.textContent = '';
    let k = 0, seed = 7;
    const r = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    txt.split(' ').forEach(function(w, wi, arr){
      const ws = h('span', 'w', null, line); ws.setAttribute('aria-hidden', 'true');
      (w + (wi < arr.length - 1 ? ' ' : '')).split('').forEach(function(ch){
        const c = h('span', 'ch', null, ws); c.textContent = ch;
        c.style.setProperty('--k', k++);
        c.style.setProperty('--tx', ((r() - .5) * 70) + 'vw');
        c.style.setProperty('--ty', ((r() - .3) * 60) + 'vh');
        c.style.setProperty('--r', ((r() - .5) * 160) + 'deg');
        c.style.setProperty('--c', TRIBES[k % 12].c);
      });
    });
  }
};

SCENES.def = {
  build(s){
    const box = $('#people', s); if(box._built) return; box._built = true;
    const M = [1, 5, 7, 10, 13, 15], SZ = [1, .82, 1.08, .9, .76, 1.04, .88, 1, .8, .94, 1.08, .78, .9, 1, .84, 1.06, .92, .8];
    for(let i = 0; i < 18; i++){
      const p = h('div', 'pp' + (M.indexOf(i) > -1 ? ' m' : ''), '<svg viewBox="0 0 40 52" style="width:' + (SZ[i] * 100) + '%"><circle cx="20" cy="12" r="9"/><path d="M3 52c0-14 7-22 17-22s17 8 17 22z"/></svg>', box);
      p.style.setProperty('--d', (i * 40) + 'ms');
    }
  }
};

SCENES.t12 = {
  build(s){
    const box = $('#t12', s); if(box._built) return; box._built = true;
    TRIBES.forEach(function(t, i){
      const c = h('article', 'tc' + (i < 6 ? ' a' : ''), '<div class="ic" style="--c:' + t.c + '">' + icon(t.id) + '</div><div><p class="nm">' + t.n + '</p><p class="mo">' + t.mo + '</p></div>', box);
      c.style.setProperty('--d', ((i % 6) * 90) + 'ms');
    });
  }
};

SCENES.slope = {
  build(s){
    const svg = $('#slope', s); if(svg._built) return; svg._built = true;
    const y = r => 70 + (r - 1) * 48, XL = 300, XR = 600;
    el('text', { x:XL - 18, y:26, 'text-anchor':'end', class:'hd', fill:'var(--rv)' }, svg, 'Rayo');
    el('text', { x:XR + 18, y:26, class:'hd', fill:'var(--bone)' }, svg, 'Athletic');
    TRIBES.slice().sort((a, b) => a.rv - b.rv).forEach(function(t, i){
      const g = el('g', { class:'t' + (t.rv <= 3 ? ' top-rv' : '') + (t.ac <= 3 ? ' top-ac' : '') + (t.id === 'dig' ? ' dg' : '') }, svg);
      const y1 = y(t.rv), y2 = y(t.ac);
      el('path', { d:'M' + XL + ' ' + y1 + ' C' + (XL + 150) + ' ' + y1 + ',' + (XR - 150) + ' ' + y2 + ',' + XR + ' ' + y2, class:'lnk', stroke:t.c, pathLength:1, style:'--d:' + (200 + i * 70) + 'ms' }, g);
      el('circle', { cx:XL, cy:y1, r:7, fill:t.c, class:'dot' }, g); el('circle', { cx:XR, cy:y2, r:7, fill:t.c, class:'dot' }, g);
      el('text', { x:22, y:y1 + 7, class:'rkn' }, g, t.rv + 'º');
      el('text', { x:XL - 18, y:y1 + 7, 'text-anchor':'end', class:'lab l', fill:'#F3F0E8' }, g, t.s);
      el('text', { x:XR + 18, y:y2 + 7, class:'lab r', fill:'#F3F0E8' }, g, t.s);
      el('text', { x:878, y:y2 + 7, 'text-anchor':'end', class:'rkn' }, g, t.ac + 'º');
    });
  },
  step(s, k){ const svg = $('#slope', s); svg.classList.toggle('f-rv', k === 1); svg.classList.toggle('f-ac', k === 2); svg.classList.toggle('f-dg', k === 3); }
};

SCENES.closeup = {
  show(s, k, instant){
    const club = s.dataset.club, d = CLOSE[club][Math.min(k, 2)], t = TB[d.t];
    const apply = function(){
      s.style.backgroundColor = t.c; s.style.setProperty('--c', t.c);
      $('.cu-club', s).innerHTML = '<i class="crest ' + club + '"></i>' + (club === 'rv' ? 'Rayo Vallecano' : 'Athletic Club') + ' · tribu prioritaria ' + d.rk + ' de 3';
      $('.cu-av', s).innerHTML = icon(t.id);
      $('.cu-name', s).textContent = t.n;
      $('.cu-mot', s).textContent = t.mo;
      $('.f-prof', s).textContent = d.prof;
      $('.f-ev', s).textContent = d.ev;
      $('.f-ch', s).innerHTML = '<span class="p">Principal: ' + d.main + '</span>' + d.sec.map(x => '<span class="s">Secundario: ' + x + '</span>').join('');
      $('.f-eu', s).textContent = eur(club === 'rv' ? t.eRv : t.eAc);
      $$('.cu-tabs i', s).forEach((x, i) => x.classList.toggle('on', i === k));
    };
    if(instant || s._k === undefined){ s._k = k; apply(); return; }
    if(s._k === k) return;
    s._k = k; s.classList.add('swapping'); later(s, 320, function(){ apply(); requestAnimationFrame(() => s.classList.remove('swapping')); });
  },
  enter(s){ s._k = undefined; },
  step(s, k, o){ SCENES.closeup.show(s, k, o.instant || s._k === undefined); }
};

SCENES.pot = {
  build(s){
    const box = $('#pot', s); if(box._built) return; box._built = true;
    ['rv','ac'].forEach(function(k){
      const pend = TRIBES.reduce((a, t) => a + (k === 'rv' ? t.pRv : t.pAc), 0), cells = Math.round(pend / 1000);
      const top = TRIBES.slice().sort((a, b) => (k === 'rv' ? b.pRv - a.pRv : b.pAc - a.pAc)).slice(0, 3);
      const w = h('div', 'pot ' + k, null, box);
      h('span', 'club ' + k, '<i class="crest ' + k + '"></i>' + (k === 'rv' ? 'Rayo Vallecano' : 'Athletic Club'), w);
      const g = h('div', 'wf', null, w);
      for(let i = 0; i < 100; i++){ const c = h('i', i >= 100 - cells ? 'p' : '', null, g); c.style.setProperty('--d', (i * 11) + 'ms'); }
      const info = h('div', 'info', null, w);
      h('div', 'nums', '<div class="pdg"><b class="num">' + eur(pend) + '</b><span>pendientes de desarrollar (' + Math.round(pend / 1000) + '%)</span></div><div><b class="num">' + eur(100000 - pend) + '</b><span>se pueden activar ya</span></div>', info).setAttribute('data-in', k === 'rv' ? '1' : '2');
      h('div', 'where', '<p class="lb">Dónde está lo pendiente</p>' + top.map(t => '<div><span><i style="--c:' + t.c + '"></i>' + t.s + '</span><b class="num">' + eur(k === 'rv' ? t.pRv : t.pAc) + '</b></div>').join(''), info);
    });
  }
};

SCENES.formats = {
  build(s){
    const box = $('#fmt', s); if(box._built) return; box._built = true;
    const sc = {}; ['rv','ac'].forEach(k => FORMATS[k].forEach((f, i) => { (sc[f[0]] = sc[f[0]] || { t:f[2] })[k] = f[1]; sc[f[0]][k + 'r'] = i + 1; }));
    const rows = Object.keys(sc).map(n => Object.assign({ n:n }, sc[n])).sort((a, b) => (b.rv + b.ac) - (a.rv + a.ac));
    h('span', 'hl', '<span class="club rv"><i class="crest rv"></i>Rayo</span>', box);
    h('span', 'hc', 'Acción comercial · tribus a las que habla', box);
    h('span', 'hr', '<span class="club ac"><i class="crest ac"></i>Athletic</span>', box);
    rows.forEach(function(r, i){
      const row = h('div', 'row' + (r.rvr <= 3 ? ' top-rv' : '') + (r.acr <= 3 ? ' top-ac' : ''), null, box);
      const d = (i * 70) + 'ms';
      h('span', 'l', '<b class="rk">' + r.rvr + 'º</b><span class="vv num">' + fmtDec(r.rv, 1) + '</span><span class="bar" style="--w:' + r.rv * 10 + ';--d:' + d + '"></span>', row);
      h('span', 'c', '<span class="an">' + r.n + '</span><span class="tp">' + r.t.map(x => '<span class="pill" style="--c:' + TB[x].c + '">' + TB[x].s + '</span>').join('') + '</span>', row);
      h('span', 'r', '<span class="bar" style="--w:' + r.ac * 10 + ';--d:' + d + '"></span><span class="vv num">' + fmtDec(r.ac, 1) + '</span><b class="rk">' + r.acr + 'º</b>', row);
    });
  }
};

SCENES.bins = {
  build(s){
    const box = $('#bins', s); if(box._built) return; box._built = true;
    s._heads = BINS.map(b => h('div', 'bin-h', '<span class="ct num"></span>' + b[1], box));
    s._toks = TRIBES.map(t => { const e = h('div', 'tok', t.s, box); e.style.setProperty('--c', t.c); return e; });
  },
  layout(s, k){
    const box = $('#bins', s), W = box.clientWidth, H = box.clientHeight, n = BINS.length, cw = W / n;
    s._heads.forEach(function(hd, i){ hd.style.left = (i * cw) + 'px'; hd.style.width = cw + 'px'; });
    const hh = Math.max.apply(null, s._heads.map(x => x.offsetHeight)) + 8;
    const th = clamp((H - hh) / 5.4, 26, 48);
    const club = k === 1 ? 'rv' : k === 2 ? 'ac' : null, cnt = {};
    TRIBES.forEach(function(t, i){
      const tok = s._toks[i]; let x, y, w;
      if(!club){ w = W / 6 - 14; x = (i % 6) * (W / 6) + 7; y = Math.floor(i / 6) * (th + 10) + 6; }
      else { const b = MAIN[club][t.id], ci = BINS.findIndex(z => z[0] === b), j = cnt[b] = (cnt[b] || 0) + 1;
        w = cw - 10; x = ci * cw + 5; y = H - hh - j * (th + 7); }
      tok.style.width = w + 'px'; tok.style.height = th + 'px';
      tok.style.setProperty('--d', (club ? i * 45 : 0) + 'ms');
      tok.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    });
    const max = Math.max.apply(null, Object.values(cnt).concat([0]));
    s._heads.forEach(function(hd, i){ const c = cnt[BINS[i][0]] || 0, ct = $('.ct', hd);
      ct.textContent = c ? c : ''; ct.classList.toggle('show', !!club && c > 0); hd.classList.toggle('top', !!club && c === max && max > 1); });
  },
  step(s, k){ requestAnimationFrame(() => SCENES.bins.layout(s, k)); }
};

function squarify(items, R){
  const out = [];
  const worst = (row, side) => { const sum = row.reduce((a, b) => a + b.a, 0), mx = Math.max.apply(null, row.map(r => r.a)), mn = Math.min.apply(null, row.map(r => r.a));
    return Math.max(side * side * mx / (sum * sum), sum * sum / (side * side * mn)); };
  function lay(row, r){
    const sum = row.reduce((a, b) => a + b.a, 0);
    if(r.w >= r.h){ const cw = sum / r.h; let yy = r.y; row.forEach(it => { const hh = it.a / cw; out.push({ k:it.k, x:r.x, y:yy, w:cw, h:hh }); yy += hh; }); return { x:r.x + cw, y:r.y, w:r.w - cw, h:r.h }; }
    const rh = sum / r.w; let xx = r.x; row.forEach(it => { const ww = it.a / rh; out.push({ k:it.k, x:xx, y:r.y, w:ww, h:rh }); xx += ww; }); return { x:r.x, y:r.y + rh, w:r.w, h:r.h - rh };
  }
  let r = Object.assign({}, R), row = [], i = 0;
  while(i < items.length){
    const side = Math.min(r.w, r.h), c = items[i];
    if(!row.length || worst(row.concat([c]), side) <= worst(row, side)){ row.push(c); i++; }
    else { r = lay(row, r); row = []; }
  }
  if(row.length) lay(row, r);
  return out;
}
SCENES.tree = {
  build(s){
    const box = $('#tree', s); if(box._built) return; box._built = true;
    s._one = h('div', 'tb one', '<span class="eu num">100.000 €</span><span class="nm">por club</span>', box);
    s._one.style.cssText = 'left:0;top:0;width:100%;height:100%;--bc:var(--lime)';
    s._blk = {};
    Object.keys(CH).forEach(function(k){ const b = h('div', 'tb', '<span class="nm">' + CH[k].n + '</span><span class="eu num"></span>', box); b.style.setProperty('--bc', GCOL[CH[k].g]); s._blk[k] = b; });
  },
  layout(s, k){
    const box = $('#tree', s), W = box.clientWidth, H = box.clientHeight;
    const club = k === 2 ? 'ac' : 'rv';
    const items = Object.keys(SPEND[club]).map(c => ({ k:c, v:SPEND[club][c] })).sort((a, b) => b.v - a.v);
    items.forEach(it => it.a = it.v / 100000 * W * H);
    const rects = squarify(items, { x:0, y:0, w:W, h:H });
    s._one.style.opacity = k === 0 ? 1 : 0;
    rects.forEach(function(r, i){
      const b = s._blk[r.k], v = SPEND[club][r.k];
      b.style.left = (r.x / W * 100) + '%'; b.style.top = (r.y / H * 100) + '%'; b.style.width = (r.w / W * 100) + '%'; b.style.height = (r.h / H * 100) + '%';
      b.style.opacity = k === 0 ? 0 : 1;
      b.style.transitionDelay = k === 1 ? (i * 70) + 'ms' : '0ms';
      $('.eu', b).textContent = eur(v);
      b.title = CH[r.k].n + ': ' + eur(v);
      const small = r.w < 120 || r.h < 70, xs = r.w < 52 || r.h < 34;
      b.classList.toggle('sm', small && !xs); b.classList.toggle('xs', xs);
    });
  },
  step(s, k){ requestAnimationFrame(() => SCENES.tree.layout(s, k)); }
};

SCENES.ptr = {
  build(s){
    const box = $('#ptr', s); if(box._built) return; box._built = true;
    ['rv','ac'].forEach(function(k){
      const p = h('div', 'ptp ptr ' + k, null, box);
      p.setAttribute('data-in', k === 'rv' ? '0' : '1'); if(k === 'rv') p.setAttribute('data-out', '1');
      BYTRIBE[k].forEach(function(r, ri){
        const tot = SPEND[k][r[0]];
        const row = h('div', 'pt-row', '<div class="hd"><b>' + (ri + 1) + 'º · ' + CH[r[0]].n + '</b><span class="num">' + eur(tot) + '</span></div>', p);
        const bar = h('div', 'pt-bar', null, row);
        r[1].forEach(function(seg, si){
          const t = TB[seg[0]], w = seg[1] / tot * 100;
          const d = h('div', null, w >= 7 ? '<b>' + t.s + '</b><span class="num">' + eur(seg[1]) + '</span>' : '', bar);
          d.style.setProperty('--w', w); d.style.setProperty('--c', t.c); d.style.setProperty('--d', (ri * 200 + si * 70) + 'ms');
          d.title = t.n + ': ' + eur(seg[1]);
        });
      });
    });
  }
};

SCENES.grp = {
  build(s){
    const box = $('#grp', s); if(box._built) return; box._built = true;
    ['rv','ac'].forEach(function(k, ki){
      const row = h('div', 'gr-row', '<span class="club ' + k + '"><i class="crest ' + k + '"></i>' + (k === 'rv' ? 'Rayo Vallecano' : 'Athletic Club') + '</span>', box);
      const bar = h('div', 'gr-bar', null, row);
      GROUPS[k].forEach(function(g, i){
        const d = h('div', null, '<b class="num">' + eur(g[2]) + '</b><span>' + (g[2] / 1000 >= 9 ? g[1] : g[1].split(' ')[0]) + '</span>', bar);
        d.style.setProperty('--w', g[2] / 1000); d.style.setProperty('--c', GCOL[g[0]]); if(g[2] < 15000) d.classList.add('nar'); d.style.setProperty('--d', (300 + ki * 300 + i * 120) + 'ms');
      });
      const big = GROUPS[k][0][2] + GROUPS[k][1][2];
      h('div', 'gr-tot', '<span>Grandes plataformas y televisión: <b class="num">' + eur(big) + '</b></span><span>Comunidad y canales propios: <b class="num">' + eur(100000 - big) + '</b></span>', row);
    });
  }
};

SCENES.voices = {
  build(s){
    const box = $('#voices', s); if(box._built) return; box._built = true;
    ['rv','ac'].forEach(function(k){
      const p = h('div', 'vpn vc ' + k, null, box);
      VOICES[k].forEach(function(v, i){
        const ini = v[0].split(/[\s/]+/).filter(w => /^[A-ZÁÉÍÓÚ]/.test(w)).slice(0, 2).map(w => w[0]).join('');
        const c = h('article', 'vcard', '<span class="o num">' + (i + 1) + '</span><span class="av">' + ini + '</span><p class="nm">' + v[0] + '</p><p class="rl">' + v[1] + '</p><div class="chs">' + v[3].map(x => '<span>' + x + '</span>').join('') + '</div><p class="fx"><small>Qué haría</small>' + v[2] + '</p>', p);
        c.style.setProperty('--d', (i * 110) + 'ms');
      });
    });
  }
};

SCENES.bfit = {
  build(s){
    const box = $('#bfit', s); if(box._built) return; box._built = true;
    ['rv','ac'].forEach(function(k){
      const p = h('div', 'bpn bfit ' + k, '<span class="h">Tribu</span><span class="h">Categoría de marca afín</span><span class="h">Dónde se vería</span><span class="h">Ya en el club</span>', box);
      BFIT[k].forEach(function(r, i){
        const t = TB[r[0]];
        const row = h('div', 'row', '<span class="tb2"><span class="pill" style="--c:' + t.c + '">' + t.s + '</span></span><span class="cat">' + r[1] + '</span><span class="whr">' + r[2] + '</span><span class="now">' + r[3] + '</span>', p);
        $$(':scope>*', row).forEach((c, j) => c.style.setProperty('--d', (i * 120 + j * 60) + 'ms'));
      });
    });
  }
};

SCENES.zones = {
  build(s){
    const box = $('#zones', s); if(box._built) return; box._built = true;
    ['rv','ac'].forEach(function(k){
      const p = h('div', 'zpn zones ' + k, null, box);
      let n = 0;
      ZONES.forEach(function(z, zi){
        const col0 = h('div', 'zone', '<p class="zh">' + z + '</p>', p), col = h('div', 'chipbox', null, col0);
        BRANDS[k][zi].forEach(function(b){
          const c = h('div', 'bchip' + (k === 'rv' ? ' rv' : '') + (b[2] ? ' h' : ''), b[0] + (b[1] ? '<small>· ' + b[1] + (b[2] ? ', histórico' : '') + '</small>' : ''), col);
          c.style.setProperty('--d', (zi * 120 + (n++ % 4) * 70) + 'ms');
        });
      });
      h('div', 'zone utv', '<p class="zh">UTV</p><p>Publicidad virtual en la señal de televisión. Derechos en renovación: es la oportunidad.</p>', p);
    });
  }
};

function duelSets(box, data){
  const nm = $('.net-name', box), du = $('.duels', box);
  data.forEach(function(d){
    h('div', null, '<b>' + d.n + '</b><span>' + d.s + '</span>', nm);
    const set = h('div', 'dset', null, du);
    d.d.forEach(function(x, xi){
      const one = h('div', 'du', '<p class="lb">' + x.lb + (x.sub ? '<small>' + x.sub + '</small>' : '') + '</p>', set);
      if(x.rt){
        h('div', 'row r', '<i class="crest rv"></i><span class="v txt" style="grid-column:2/-1">' + x.rt + '</span>', one);
        h('div', 'row', '<i class="crest ac"></i><span class="v txt" style="grid-column:2/-1">' + x.at + '</span>', one);
        return;
      }
      const mx = Math.max(x.r[0], x.a[0]);
      const val = v => fmtDec(v[0], v[2] || 0) + (v[1] || '');
      [['r', x.r, x.rn], ['a', x.a, x.an]].forEach(function(p, pi){
        const win = x.win && ((x.win === 'r') === (p[0] === 'r'));
        h('div', 'row' + (p[0] === 'r' ? ' r' : ''), '<i class="crest ' + (p[0] === 'r' ? 'rv' : 'ac') + '"></i><span class="tr"><i style="--w:' + (p[1][0] / mx * 100) + ';--d:' + (xi * 250 + pi * 120) + 'ms"></i></span><span class="v num">' + val(p[1]) + (p[2] ? '<small>' + p[2] + '</small>' : '') + '</span>', one);
      });
    });
  });
}
function duelStep(s, box, tabs, k){
  $$('.net-name>*', box).forEach((x, i) => x.classList.toggle('cur', i === k));
  $$('.duels>.dset', box).forEach((x, i) => x.classList.toggle('cur', i === k));
  $$('span', tabs).forEach((x, i) => x.classList.toggle('cur', i === k));
}
SCENES.social = {
  build(s){ const b = $('#net', s); if(b._built) return; b._built = true; duelSets(b, SOCIAL); },
  step(s, k){ duelStep(s, $('#net', s), $('#netTabs', s), k); }
};
SCENES.tv = {
  build(s){ const b = $('#tvnet', s); if(b._built) return; b._built = true; duelSets(b, TVA); },
  step(s, k){ duelStep(s, $('#tvnet', s), $('#tvTabs', s), k); }
};

/* =========================================================
   NAVEGACIÓN
   ========================================================= */
const deck = $('#deck');
const slides = $$('.slide', deck);
const rail = $('#rail'), progress = $('#progress'), count = $('#count'), hint = $('#hint'), uiCh = $('#uiChapter');
let cur = -1, pending = null, touchMode = false, ready = false;

CHAPTERS.forEach(function(c, i){
  const b = h('button', null, '<span>' + (i ? '0' + i + ' · ' : '') + c + '</span><i></i>', rail);
  b.type = 'button'; b.setAttribute('aria-label', 'Ir a ' + c);
  b.addEventListener('click', () => goChapter(i));
});
const railBtns = $$('button', rail);
function goChapter(i){ const idx = slides.findIndex(s => +s.dataset.chapter === i); if(idx > -1) goTo(idx, 0); }

function stepsOf(s){ return +(s.dataset.steps || 1); }
function sceneOf(s){ return SCENES[s.dataset.scene] || {}; }
function setStep(s, k, opt){
  opt = opt || {};
  k = clamp(k, 0, stepsOf(s) - 1);
  s._step = k;
  for(let i = 1; i <= 7; i++) s.classList.toggle('st' + i, i <= k);
  const sc = sceneOf(s);
  if(sc.step) sc.step(s, k, opt);
}
function enterSlide(s, step, force){
  const sc = sceneOf(s), instant = force || step > 0 || REDUCED;
  stopAll(s);
  s.classList.add('no-tr'); s.classList.remove('on');
  for(let i = 1; i <= 7; i++) s.classList.remove('st' + i);
  if(sc.build) sc.build(s);
  void s.offsetWidth;
  if(sc.enter) sc.enter(s, { instant:instant, step:step });
  setStep(s, step, { instant:true });
  void s.offsetWidth;
  if(!instant) s.classList.remove('no-tr');
  s.classList.add('on');
  if(instant) requestAnimationFrame(() => requestAnimationFrame(() => s.classList.remove('no-tr')));
}
function isLight(s){ return /\b(bone|sand|lime|tribe)\b/.test(s.className); }
function activate(i, step, auto){
  if(cur > -1 && cur !== i){ const old = slides[cur]; const sc = sceneOf(old); if(sc.leave) sc.leave(old); stopAll(old); old.classList.remove('on'); }
  cur = i;
  const s = slides[i];
  slides.forEach((x, j) => { if(j === i) x.removeAttribute('inert'); else x.setAttribute('inert', ''); });
  enterSlide(s, step);
  document.body.classList.toggle('ui-dark', isLight(s));
  document.body.classList.toggle('at-cover', i === 0);
  document.body.classList.toggle('at-close', i === slides.length - 1);
  const ch = +s.dataset.chapter;
  uiCh.textContent = ch ? '0' + ch + ' · ' + CHAPTERS[ch] : 'Rayo Vallecano y Athletic Club';
  railBtns.forEach((b, j) => b.setAttribute('aria-current', j === ch ? 'true' : 'false'));
  progress.style.width = ((i + 1) / slides.length * 100) + '%';
  count.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
  if(i > 0) hint.classList.add('gone');
  hideTip();
  if(auto && touchMode) autoplay(s);
}
function autoplay(s){ const n = stepsOf(s); for(let k = 1; k < n; k++) later(s, 1900 * k + 600, () => { if(slides[cur] === s && s._step < k) setStep(s, k); }); }
function goTo(i, step){
  i = clamp(i, 0, slides.length - 1);
  if(i === cur){ setStep(slides[i], step || 0); return; }
  pending = { i:i, step:step || 0, t:performance.now() };
  const top = slides[i].offsetTop;
  if(Math.abs(deck.scrollTop - top) < 2){ const p = pending; pending = null; activate(p.i, p.step, false); return; }
  deck.scrollTo({ top:top, behavior:REDUCED ? 'auto' : 'smooth' });
  setTimeout(() => { if(pending && pending.i === i){ const p = pending; pending = null; deck.scrollTop = top; activate(p.i, p.step, false); } }, 1400);
}
function busy(){ return pending && performance.now() - pending.t < 1200; }
function next(){ if(busy()) return; const s = slides[cur]; if(s._step < stepsOf(s) - 1) setStep(s, s._step + 1); else if(cur < slides.length - 1) goTo(cur + 1, 0); }
function prev(){ if(busy()) return; const s = slides[cur]; if(s._step > 0) setStep(s, s._step - 1); else if(cur > 0){ const p = slides[cur - 1]; goTo(cur - 1, stepsOf(p) - 1); } }

const io = new IntersectionObserver(function(entries){
  entries.forEach(function(e){
    if(!ready || !e.isIntersecting || e.intersectionRatio < .6) return;
    const i = slides.indexOf(e.target);
    if(pending){ if(pending.i === i){ const p = pending; pending = null; activate(i, p.step, false); } return; }
    if(i !== cur) activate(i, 0, true);
  });
}, { root:deck, threshold:[.6, .95] });
slides.forEach(s => io.observe(s));

addEventListener('keydown', function(e){
  if(e.altKey || e.ctrlKey || e.metaKey) return;
  const onBtn = (e.target.tagName || '').toLowerCase() === 'button';
  if(['ArrowRight','ArrowDown','PageDown'].indexOf(e.key) > -1 || (e.key === ' ' && !onBtn)){ e.preventDefault(); touchMode = false; next(); }
  else if(['ArrowLeft','ArrowUp','PageUp'].indexOf(e.key) > -1){ e.preventDefault(); touchMode = false; prev(); }
  else if(e.key === 'Home'){ e.preventDefault(); goTo(0, 0); }
  else if(e.key === 'End'){ e.preventDefault(); goTo(slides.length - 1, 0); }
  else if(e.key === 'f' || e.key === 'F'){ e.preventDefault(); toggleFs(); }
});
let wheelLock = false, wheelAcc = 0, wheelTimer;
deck.addEventListener('wheel', function(e){
  e.preventDefault(); clearTimeout(wheelTimer);
  wheelTimer = setTimeout(() => { wheelLock = false; wheelAcc = 0; }, 190);
  if(wheelLock) return;
  wheelAcc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if(Math.abs(wheelAcc) > 38){ wheelLock = true; touchMode = false; wheelAcc > 0 ? next() : prev(); }
}, { passive:false });
deck.addEventListener('pointerup', function(e){ if(e.pointerType !== 'touch') return; if(e.target.closest('button, a, [tabindex]')) return; touchMode = true; next(); });

const fsBtn = $('#fsBtn');
function inFs(){ return !!(document.fullscreenElement || document.webkitFullscreenElement); }
function toggleFs(){ const r = document.documentElement; try{ if(!inFs()){ const p = (r.requestFullscreen || r.webkitRequestFullscreen).call(r); if(p && p.catch) p.catch(() => {}); } else (document.exitFullscreen || document.webkitExitFullscreen).call(document); }catch(err){} }
fsBtn.addEventListener('click', e => { e.stopPropagation(); toggleFs(); fsBtn.blur(); });
if(!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) fsBtn.hidden = true;


/* =========================================================
   DESCARGA EN PDF
   Solo diapositivas con información, en su estado final (sin animaciones).
   Si un paso sustituye contenido (Rayo / Athletic), se imprime cada estado.
   ========================================================= */
const PRINT = [ [0],[2],[0],[2],[0],[2],[1],[0,1],null,[2],[2],[1,2],[0,1,2],[0,1,2],[3],[1,2],[1,2],[1,2],[0,1],[1],[1,2],[1,2],[1,2],[0,1,2,3],[0,1,2,3],[2],[2],[1],[2],[0,1],null ];
const wait = ms => new Promise(r => setTimeout(r, ms));
const frames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
let printing = false;
async function makePdf(keep){
  if(printing) return; printing = true;
  const busy = $('#busy'), bar = $('#busyBar');
  busy.classList.add('show'); $('#busyT').textContent = 'Preparando el PDF…';
  const back = { i:cur, k:slides[cur]._step || 0 };
  const sizeCss = h('style', null, '@page{size:' + innerWidth + 'px ' + innerHeight + 'px;margin:0}', document.head);
  const root = h('div', null, null, document.body); root.id = 'printRoot';
  const jobs = []; slides.forEach((s, i) => (PRINT[i] || []).forEach(k => jobs.push([i, Math.min(k, stepsOf(s) - 1)])));
  try{
    for(let n = 0; n < jobs.length; n++){
      const s = slides[jobs[n][0]], k = jobs[n][1], sc = sceneOf(s);
      enterSlide(s, k, true);
      s.classList.add('no-tr');
      await frames(); await wait(s.querySelector('canvas') ? 2800 : 60); await frames();
      const c = s.cloneNode(true);
      c.removeAttribute('inert'); c.classList.add('no-tr');
      const cv = s.querySelector('canvas'), cc = c.querySelector('canvas');
      if(cv && cc){ const img = new Image(); img.src = cv.toDataURL('image/png'); img.className = cc.className; img.style.objectFit = 'cover'; cc.replaceWith(img); }
      root.appendChild(c);
      if(sc.leave) sc.leave(s); stopAll(s); s.classList.remove('on');
      bar.style.width = ((n + 1) / jobs.length * 100) + '%';
    }
    $('#busyT').textContent = 'Elige «Guardar como PDF» en el diálogo de impresión.';
    await wait(400);
    busy.classList.remove('show');
    await frames();
    if(keep === true) return;
    window.print();
  } finally {
    if(keep === true){ printing = false; return; }
    root.remove(); sizeCss.remove(); bar.style.width = '0';
    busy.classList.remove('show');
    const s = slides[back.i]; deck.scrollTop = s.offsetTop; cur = -1; activate(back.i, back.k, false);
    printing = false;
  }
}
function downloadPdf(){
  const tag = document.getElementById('pdfData');
  if(!tag || !tag.textContent.trim()){
    const a = document.createElement('a'); a.href = 'Rayo_Athletic_Comparativa_IPs.pdf'; a.download = 'Rayo_Athletic_Comparativa_IPs.pdf'; a.target = '_blank';
    document.body.appendChild(a); a.click(); a.remove(); return;
  }
  const bin = atob(tag.textContent.trim()), buf = new Uint8Array(bin.length);
  for(let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([buf], { type:'application/pdf' }));
  const a = document.createElement('a'); a.href = url; a.download = 'Rayo_Athletic_Comparativa_IPs.pdf';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
$('#pdfBtn').addEventListener('click', e => { e.stopPropagation(); $('#pdfBtn').blur(); downloadPdf(); });

let rsz;
addEventListener('resize', () => { if(printing) return; clearTimeout(rsz); rsz = setTimeout(() => { if(cur < 0) return; const s = slides[cur]; deck.scrollTop = s.offsetTop; enterSlide(s, s._step || 0); }, 180); });

window.GECAdeck = { goTo, next, prev, slides, setStep:(k) => setStep(slides[cur], k), makePdf };
function start(){
  if(ready) return; ready = true;
  const m = /^#(\d+)(?:\.(\d+))?$/.exec(location.hash);
  const i = m ? clamp(+m[1] - 1, 0, slides.length - 1) : 0, st = m && m[2] ? +m[2] : 0;
  deck.scrollTop = slides[i].offsetTop;
  activate(i, Math.min(st, stepsOf(slides[i]) - 1), false);
  setTimeout(() => hint.classList.add('gone'), 9000);
}
if(document.fonts && document.fonts.ready) document.fonts.ready.then(start, start); else start();
setTimeout(start, 1500);
})();
