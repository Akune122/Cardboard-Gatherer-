// Les trois boosters en 3D : un manège, celui de devant fait un tour puis laisse sa place.
{
  const PACKS = [ // w = largeur pour une hauteur de 2 ; color = fond de la page
    { key: 'pokemon', w: 1.27, color: '#174a9c' },
    { key: 'magic', w: 1.14, color: '#0b6339' },
    { key: 'yugioh', w: 1.16, color: '#b3121d' }
  ];
  const TURN = 6.4, MOVE = 1.25; // secondes devant, secondes de passage
  const $ = id => document.getElementById(id), stage = $('stage'), hero = document.querySelector('.hero');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  const clamp = t => Math.max(0, Math.min(1, t));
  let active = 0, paused = calm, go = () => {}, draw = () => {};

  const mark = i => {
    active = i;
    document.documentElement.style.setProperty('--g', PACKS[i].color);
    PACKS.forEach((_, j) => $('pick' + j).setAttribute('aria-pressed', j === i));
    $('flat').src = BOOSTERS[PACKS[i].key];
  };
  const setPause = p => {
    paused = p;
    $('pause').setAttribute('aria-label', p ? 'Relancer la rotation' : 'Mettre la rotation en pause');
    $('pause').querySelector('path').setAttribute('d', p ? 'M7 4l13 8-13 8z' : 'M6 4h4v16H6zM14 4h4v16h-4z');
  };
  mark(0); setPause(paused);
  PACKS.forEach((_, i) => $('pick' + i).onclick = () => {
    go(i);
    window.cgTrack?.('booster_select', { booster: PACKS[i].key });
  });
  $('pause').onclick = () => setPause(!paused);

  try { start(); } catch (e) { // pas de WebGL : image fixe
    console.warn(e); $('flat').hidden = false; $('pause').hidden = true; go = mark;
  }

  function start() {
    const gl = new THREE.WebGLRenderer({ canvas: $('scene'), alpha: true, antialias: true });
    gl.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 40), DIST = 7.5;
    cam.position.z = DIST;
    scene.fog = new THREE.Fog(PACKS[0].color, 7.6, 14.5);

    // Reflets : un studio photo dessiné à la main
    const env = document.createElement('canvas'); env.width = 1024; env.height = 512;
    const x = env.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#d5dcea'); g.addColorStop(.5, '#6d7386'); g.addColorStop(1, '#24242e');
    x.fillStyle = g; x.fillRect(0, 0, 1024, 512); x.filter = 'blur(5px)'; x.fillStyle = '#fff';
    [[120, 90, 70, 270], [330, 40, 200, 80], [640, 110, 44, 260], [850, 60, 110, 190], [710, 130, 16, 220]].forEach(r => x.fillRect(...r));
    const et = new THREE.CanvasTexture(env); et.mapping = THREE.EquirectangularReflectionMapping; et.colorSpace = THREE.SRGBColorSpace;
    scene.environment = new THREE.PMREMGenerator(gl).fromEquirectangular(et).texture;
    const key = new THREE.DirectionalLight('#fff', 1.5); key.position.set(-3, 4, 6); scene.add(key);

    // Relief fin : soudures crantées et plis du film
    const bc = document.createElement('canvas'); bc.width = 512; bc.height = 1024;
    const b = bc.getContext('2d'); b.fillStyle = '#808080'; b.fillRect(0, 0, 512, 1024);
    for (let i = 0; i < 512; i += 8) { b.fillStyle = '#fff'; b.fillRect(i, 0, 4, 68); b.fillRect(i, 956, 4, 68); }
    const bump = new THREE.CanvasTexture(bc);

    const SEAL = .072;
    function shell(w, side) {
      const geo = new THREE.PlaneGeometry(w, 2, 72, 110), p = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const u = uv.getX(i), v = uv.getY(i), edge = Math.min(v, 1 - v);
        const open = clamp((edge - SEAL) / .2), k = Math.sin(open * Math.PI / 2);
        const across = Math.sin(Math.PI * u) ** .55;
        const plis = Math.sin(u * 31 + Math.sin(u * 9) * 3 + (v > .5 ? 2 : 0)) * .017 * Math.exp(-(((edge - SEAL - .05) / .06) ** 2));
        const creux = Math.sin(v * 13 + u * 5) * .006 + Math.sin(u * 8 - v * 7) * .006;
        const z = .006 + across * (k * .135 + plis + creux * k);
        const pinch = 1 - .022 * Math.sin(Math.PI * clamp((v - SEAL) / (1 - 2 * SEAL))); // les soudures débordent un peu
        p.setXYZ(i, p.getX(i) * pinch * side, p.getY(i), z * side);
      }
      geo.computeVertexNormals();
      return geo;
    }
    const aniso = gl.capabilities.getMaxAnisotropy();
    const packs = PACKS.map(P => {
      const grp = new THREE.Group(), scan = { value: -1 };
      [['', 1], ['Back', -1]].forEach(([suf, side]) => {
        const map = new THREE.TextureLoader().load(BOOSTERS[P.key + suf], () => draw());
        map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = aniso;
        const mat = new THREE.MeshPhysicalMaterial({ map, bumpMap: bump, bumpScale: 2, metalness: .3, roughness: .3, clearcoat: .7, clearcoatRoughness: .16, iridescence: .35, iridescenceIOR: 1.5, envMapIntensity: 1.15 });
        mat.onBeforeCompile = s => { // ligne de scan lumineuse
          s.uniforms.scan = scan;
          s.fragmentShader = 'uniform float scan;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>',
            `#include <emissivemap_fragment>
             float d = vMapUv.y - scan;
             totalEmissiveRadiance += vec3(1.,.9,.45) * (smoothstep(.008,0.,abs(d))*1.6 + step(0.,d)*smoothstep(.2,0.,d)*.4);`);
        };
        grp.add(new THREE.Mesh(shell(P.w, side), mat));
      });
      scene.add(grp);
      return { grp, scan };
    });

    let from = 0, pos = 0, to = 0, mt = 1, dwell = 0, time = 0, last = 0, spread = 2, scale = 1;
    let drag = null, dragYaw = 0, dragV = 0, tiltX = 0, tiltY = 0, tx = 0, ty = 0;
    const fog = new THREE.Color(PACKS[0].color);

    go = i => {
      const cur = Math.round(to), d = ((i - cur) % 3 + 4) % 3 - 1; // -1, 0 ou 1
      if (!d) { dwell = 0; return; }
      from = pos; to = cur + d; mt = calm ? 1 : 0; dwell = 0;
      if (calm) pos = to;
      mark(i); fog.set(PACKS[i].color); draw();
    };

    const size = () => {
      const W = hero.clientWidth, H = hero.clientHeight, h = hero.getBoundingClientRect(), s = stage.getBoundingClientRect();
      const ppu = Math.min(s.height / 2.45, s.width / 2.0);
      gl.setSize(W, H, false); cam.aspect = W / H;
      cam.fov = 2 * Math.atan(H / ppu / 2 / DIST) * 180 / Math.PI;
      cam.setViewOffset(W, H, W / 2 - (s.left - h.left + s.width / 2), H / 2 - (s.top - h.top + s.height / 2), W, H);
      cam.updateProjectionMatrix();
      spread = Math.min(2.15, s.width / ppu * .62);
      draw();
    };

    draw = () => {
      scene.fog.color.lerp(fog, calm ? 1 : .07);
      packs.forEach(({ grp, scan }, i) => {
        const a = (i - pos) * Math.PI * 2 / 3, c = Math.cos(a), front = clamp((c + .5) / 1.5), me = i === active;
        grp.position.set(Math.sin(a) * spread, Math.sin(time * 1.3 + i * 2) * .035 * (calm ? 0 : 1) + (1 - front) * .12, (c - 1) * 1.75);
        let yaw = Math.sin(a) * -.5 + (calm ? 0 : Math.sin(time * .8 + i) * .12) ;
        if (me) {
          yaw += ease(mt) * Math.PI * 2 + ease(clamp((dwell - 2.3) / 3.6)) * Math.PI * 2 + dragYaw + tiltY;
          scan.value = mt < 1 || dwell > 2 || calm ? -1 : 1.1 - dwell / 1.6 * 1.3;
        } else scan.value = -1;
        grp.rotation.set(me ? tiltX : 0, yaw, Math.sin(a) * -.1 + (me ? -.035 : 0));
      });
      gl.render(scene, cam);
    };

    const tick = now => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!paused) time += dt;
      if (mt < 1) { mt = Math.min(1, mt + dt / MOVE); pos = from + (to - from) * ease(mt); }
      else if (!paused && !drag) { dwell += dt; if (dwell > TURN) go((active + 1) % 3); }
      if (!drag) { // après un lancer, le booster revient de face
        dragV *= .95; dragYaw += dragV;
        const home = Math.round(dragYaw / (Math.PI * 2)) * Math.PI * 2;
        if (Math.abs(dragV) < .02) dragYaw += (home - dragYaw) * .06;
      }
      tiltX += (tx - tiltX) * .08; tiltY += (ty - tiltY) * .08;
      draw();
    };
    let raf = 0;
    const run = on => { cancelAnimationFrame(raf); raf = 0; if (on) { last = performance.now(); raf = requestAnimationFrame(tick); } };

    stage.onpointerdown = e => { drag = { x: e.clientX }; dragV = 0; stage.setPointerCapture(e.pointerId); };
    stage.onpointermove = e => { if (!drag) return; dragV = (e.clientX - drag.x) * .011; dragYaw += dragV; drag.x = e.clientX; if (calm) draw(); };
    stage.onpointerup = stage.onpointercancel = () => drag = null;
    if (!calm) hero.onpointermove = e => { if (e.pointerType !== 'mouse') return; const r = hero.getBoundingClientRect(); ty = ((e.clientX - r.left) / r.width - .7) * .35; tx = ((e.clientY - r.top) / r.height - .5) * .3; };

    const ro = new ResizeObserver(size); ro.observe(stage); ro.observe(hero); size();
    // On ne dessine que si le haut de page est visible. En mouvement réduit : seulement sur action.
    if (!calm) { const io = new IntersectionObserver(([v]) => run(v.isIntersecting)); io.observe(hero); }
  }
}
