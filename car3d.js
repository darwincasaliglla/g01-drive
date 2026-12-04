/* Modelo 3D estilizado de un SUV compacto gris (proporciones de un SWM G01), girable con el dedo.
   No es una réplica exacta: se arma con formas simples para que corra fluido en un iPad 7. */
(function () {
  'use strict';
  function mount(el) {
    if (!window.THREE || !el) return null;
    const T = THREE;
    let renderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); }
    catch (e) { return null; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.9;
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none';
    el.appendChild(renderer.domElement);

    const scene = new T.Scene();
    if (T.RoomEnvironment) {
      const pm = new T.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
    }
    scene.add(new T.HemisphereLight(0xdde8ff, 0x0a0c10, 0.3));
    const key = new T.DirectionalLight(0xffffff, 1.2); key.position.set(4, 6, 3); scene.add(key);
    const rim = new T.DirectionalLight(0x64d2ff, 0.9); rim.position.set(-5, 2.5, -4); scene.add(rim);

    const camera = new T.PerspectiveCamera(26, 1, 0.1, 100);
    camera.position.set(6.2, 3.4, 6.4);

    /* ----- Materiales ----- */
    const paint = new T.MeshPhysicalMaterial({ color: 0x80868e, metalness: 0.75, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.9 });
    const glass = new T.MeshPhysicalMaterial({ color: 0x03060a, metalness: 0.4, roughness: 0.03, clearcoat: 1, envMapIntensity: 0.6 });
    const gloss = new T.MeshPhysicalMaterial({ color: 0x07080a, metalness: 0.5, roughness: 0.15, clearcoat: 1, envMapIntensity: 0.5 });
    const black = new T.MeshStandardMaterial({ color: 0x0c0d0f, roughness: 0.8, metalness: 0.05, envMapIntensity: 0.25 });
    const chrome = new T.MeshStandardMaterial({ color: 0xe4e8ee, roughness: 0.12, metalness: 1 });
    const tire = new T.MeshStandardMaterial({ color: 0x0a0a0b, roughness: 0.92, envMapIntensity: 0.2 });
    const rimM = new T.MeshStandardMaterial({ color: 0x3a3f46, roughness: 0.3, metalness: 0.9 });
    const rimLip = new T.MeshStandardMaterial({ color: 0xcfd4da, roughness: 0.2, metalness: 1 });
    const disc = new T.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.45, metalness: 0.8 });
    const caliper = new T.MeshStandardMaterial({ color: 0xd21f2b, roughness: 0.4, metalness: 0.2 });
    const led = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeaf4ff, emissiveIntensity: 2 });
    const red = new T.MeshStandardMaterial({ color: 0x8a0a0a, emissive: 0xff2a1a, emissiveIntensity: 1.4 });

    const car = new T.Group(); scene.add(car);
    const box = (w, h, d, m, x, y, z, parent) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); (parent || car).add(o); return o; };

    /* ----- Carrocería: perfil lateral con curvas, extruido y redondeado ----- */
    const WB = 1.36, WY = 0.4, AR = 0.47;
    const s = new T.Shape();
    s.moveTo(-2.15, 0.33);
    s.lineTo(-WB - AR, 0.33); s.lineTo(-WB - AR, WY); s.absarc(-WB, WY, AR, Math.PI, 0, true); s.lineTo(-WB + AR, 0.33);
    s.lineTo(WB - AR, 0.33); s.lineTo(WB - AR, WY); s.absarc(WB, WY, AR, Math.PI, 0, true); s.lineTo(WB + AR, 0.33);
    s.lineTo(2.1, 0.33);
    s.quadraticCurveTo(2.33, 0.35, 2.33, 0.58);
    s.lineTo(2.31, 0.78);
    s.quadraticCurveTo(2.28, 0.95, 2.08, 0.98);
    s.quadraticCurveTo(1.6, 1.03, 1.15, 1.08);
    s.lineTo(0.4, 1.47);
    s.quadraticCurveTo(0.18, 1.58, -0.3, 1.57);
    s.lineTo(-1.55, 1.53);
    s.quadraticCurveTo(-1.98, 1.51, -2.1, 1.38);
    s.lineTo(-2.22, 1.08);
    s.quadraticCurveTo(-2.3, 0.95, -2.29, 0.7);
    s.lineTo(-2.28, 0.45);
    s.quadraticCurveTo(-2.27, 0.34, -2.15, 0.33);
    const BW = 1.62;
    const bodyG = new T.ExtrudeGeometry(s, { depth: BW, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.08, bevelSegments: 8, curveSegments: 28 });
    bodyG.translate(0, 0, -BW / 2);
    car.add(new T.Mesh(bodyG, paint));

    /* ----- Vidrios con pilares negros (techo flotante) ----- */
    const g = new T.Shape();
    g.moveTo(1.21, 1.14); g.lineTo(0.47, 1.53); g.quadraticCurveTo(0.25, 1.6, -0.3, 1.59);
    g.lineTo(-1.6, 1.56); g.quadraticCurveTo(-2.06, 1.55, -2.24, 1.38); g.lineTo(-2.34, 1.12); g.closePath();
    const glassG = new T.ExtrudeGeometry(g, { depth: 1.9, bevelEnabled: false, curveSegments: 16 });
    glassG.translate(0, 0, -0.95);
    car.add(new T.Mesh(glassG, glass));
    box(0.09, 0.4, 1.915, gloss, -0.5, 1.34, 0);       // pilar B negro
    box(0.14, 0.34, 1.915, gloss, -1.62, 1.3, 0);      // pilar C negro
    box(3.42, 0.025, 1.925, chrome, -0.52, 1.125, 0);  // moldura cromada de ventanas
    box(1.7, 0.05, 1.5, gloss, -0.75, 1.64, 0);        // techo negro

    /* ----- Detalles de carrocería ----- */
    box(1.9, 0.16, 1.9, black, 0, 0.43, 0);            // estribos
    box(0.1, 0.3, 1.55, black, 2.39, 0.47, 0);         // parachoques delantero bajo
    box(0.1, 0.3, 1.55, black, -2.37, 0.47, 0);        // parachoques trasero bajo
    box(0.04, 0.04, 1.2, chrome, 2.45, 0.37, 0);       // protector delantero
    box(0.04, 0.04, 1.2, chrome, -2.43, 0.37, 0);      // protector trasero
    box(0.06, 0.24, 1.15, gloss, 2.4, 0.71, 0);        // parrilla
    for (let i = 0; i < 4; i++) box(0.02, 0.015, 1.1, chrome, 2.435, 0.62 + i * 0.06, 0);
    box(0.03, 0.025, 1.45, led, 2.34, 0.975, 0);        // franja LED delantera
    box(0.03, 0.035, 1.5, red, -2.33, 1.04, 0);        // franja trasera
    box(0.36, 0.05, 1.6, gloss, -1.95, 1.56, 0);       // alerón
    for (const x of [0.58, -0.5]) box(0.008, 0.56, 1.885, black, x, 0.8, 0); // líneas de puertas
    for (const z of [-1, 1]) {
      box(0.08, 0.07, 0.34, led, 2.38, 0.88, z * 0.58);  // faros
      box(0.06, 0.12, 0.3, red, -2.365, 0.96, z * 0.7);// stops
      box(0.22, 0.12, 0.17, gloss, 0.92, 1.17, z * 1.0);// retrovisores
      box(0.04, 0.015, 0.2, led, 0.92, 1.12, z * 1.07);// direccional en retrovisor
      box(1.9, 0.04, 0.05, chrome, -0.78, 1.7, z * 0.66);// barras de techo
      for (const x of [0.25, -0.85]) box(0.14, 0.03, 0.02, chrome, x, 0.98, z * 0.945); // manijas
    }

    /* Brillo de luces */
    const gcv = document.createElement('canvas'); gcv.width = gcv.height = 64;
    const gx = gcv.getContext('2d'), gg = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gg.addColorStop(0, 'rgba(255,255,255,1)'); gg.addColorStop(0.25, 'rgba(200,230,255,.5)'); gg.addColorStop(1, 'rgba(200,230,255,0)');
    gx.fillStyle = gg; gx.fillRect(0, 0, 64, 64);
    const glowTex = new T.CanvasTexture(gcv);
    const glow = (x, y, z, c, sc) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
      sp.position.set(x, y, z); sp.scale.set(sc, sc, sc); car.add(sp); };
    for (const z of [-0.6, 0.6]) { glow(2.46, 0.88, z * 0.97, 0xdff0ff, 0.42); glow(-2.43, 0.96, z * 1.17, 0xff3020, 0.35); }

    /* ----- Pasos de rueda negros ----- */
    for (const x of [-WB, WB]) {
      const a = new T.Shape(); a.absarc(x, WY, AR + 0.09, Math.PI, 0, true); a.lineTo(x + AR, WY); a.absarc(x, WY, AR, 0, Math.PI, false); a.closePath();
      const ag = new T.ExtrudeGeometry(a, { depth: 1.95, bevelEnabled: false, curveSegments: 28 }); ag.translate(0, 0, -0.975);
      car.add(new T.Mesh(ag, black));
    }

    /* ----- Ruedas deportivas ----- */
    const wheels = [];
    function wheel(x, z) {
      const w = new T.Group(), side = z > 0 ? 1 : -1;
      const t = new T.Mesh(new T.CylinderGeometry(0.38, 0.38, 0.27, 48), tire); t.rotation.x = Math.PI / 2; w.add(t);
      const tw = new T.Mesh(new T.TorusGeometry(0.33, 0.05, 12, 48), tire); tw.position.z = side * 0.12; w.add(tw);
      const lip = new T.Mesh(new T.TorusGeometry(0.285, 0.014, 8, 48), rimLip); lip.position.z = side * 0.14; w.add(lip);
      const barrel = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.27, 40), rimM); barrel.rotation.x = Math.PI / 2; w.add(barrel);
      const dsk = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.02, 32), disc); dsk.rotation.x = Math.PI / 2; dsk.position.z = side * 0.1; w.add(dsk);
      const cal = box(0.09, 0.16, 0.06, caliper, 0.16, 0.06, side * 0.11, w); cal.rotation.z = -0.5;
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5;
        const sp = new T.Mesh(new T.BoxGeometry(0.03, 0.25, 0.025), i % 2 ? rimM : rimLip);
        sp.position.set(Math.sin(a) * 0.14, Math.cos(a) * 0.14, side * 0.145); sp.rotation.z = -a; w.add(sp);
      }
      const hub = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.3, 20), rimLip); hub.rotation.x = Math.PI / 2; w.add(hub);
      w.position.set(x, WY, z); car.add(w); wheels.push(w);
    }
    for (const x of [-WB, WB]) for (const z of [-0.87, 0.87]) wheel(x, z);

    /* ----- Plataforma de exhibición ----- */
    const floor = new T.Mesh(new T.CircleGeometry(3.3, 64), new T.MeshBasicMaterial({ color: 0x10151c }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = 0.0; scene.add(floor);
    const ring = new T.Mesh(new T.TorusGeometry(3.3, 0.015, 8, 96), new T.MeshBasicMaterial({ color: 0x64d2ff, transparent: true, opacity: 0.4 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.01; scene.add(ring);
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const cx = cv.getContext('2d'), gr = cx.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
    const sh = new T.Mesh(new T.PlaneGeometry(6.2, 3.2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.012; scene.add(sh);
    car.position.y = 0.02;

    /* ----- Controles ----- */
    const ctl = new T.OrbitControls(camera, renderer.domElement);
    ctl.target.set(0, 0.65, 0);
    ctl.enablePan = false; ctl.enableDamping = true; ctl.dampingFactor = 0.08;
    ctl.minPolarAngle = 0.6; ctl.maxPolarAngle = 1.45;
    ctl.autoRotate = true; ctl.autoRotateSpeed = 1.0;
    let idle;
    ctl.addEventListener('start', () => { ctl.autoRotate = false; clearTimeout(idle); });
    ctl.addEventListener('end', () => { clearTimeout(idle); idle = setTimeout(() => { ctl.autoRotate = true; }, 8000); });

    function resize() {
      const w = el.clientWidth || 1, h = el.clientHeight || 1;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      // Distancia para que el auto y la plataforma quepan a lo ancho de la tarjeta.
      const hf = 2 * Math.atan(Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
      const d = Math.max(8.5, 2.75 / Math.tan(hf / 2));
      ctl.minDistance = d * 0.6; ctl.maxDistance = d * 1.5;
      camera.position.sub(ctl.target).setLength(d).add(ctl.target);
      camera.updateProjectionMatrix(); ctl.update();
    }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(el); else window.addEventListener('resize', resize);
    resize();

    // Dibuja a 30 cuadros por segundo como máximo y se pausa si la pantalla no está visible.
    let last = 0, paused = false;
    function loop(t) {
      requestAnimationFrame(loop);
      if (paused || document.hidden || !el.clientWidth || t - last < 33) return;
      last = t; ctl.update(); renderer.render(scene, camera);
    }
    requestAnimationFrame(loop);
    return { pause(v) { paused = !!v; }, setColor(hex) { paint.color.set(hex); } };
  }
  window.G01Car = { mount };
})();
