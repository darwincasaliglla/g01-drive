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
    renderer.toneMappingExposure = 0.82;
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none';
    el.appendChild(renderer.domElement);

    const scene = new T.Scene();
    if (T.RoomEnvironment) {
      const pm = new T.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
    }
    scene.add(new T.HemisphereLight(0xdde8ff, 0x101215, 0.35));
    const sun = new T.DirectionalLight(0xffffff, 1.1); sun.position.set(4, 6, 3); scene.add(sun);

    const camera = new T.PerspectiveCamera(28, 1, 0.1, 100);
    camera.position.set(6.2, 2.6, 6.4);

    /* ----- Materiales ----- */
    const paint = new T.MeshPhysicalMaterial({ color: 0x767c84, metalness: 0.7, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.75 });
    const glass = new T.MeshPhysicalMaterial({ color: 0x04070a, metalness: 0.3, roughness: 0.04, clearcoat: 1, envMapIntensity: 0.45 });
    const black = new T.MeshStandardMaterial({ color: 0x0c0d0f, roughness: 0.8, metalness: 0.05, envMapIntensity: 0.25 });
    const chrome = new T.MeshStandardMaterial({ color: 0xc9ced4, roughness: 0.18, metalness: 1 });
    const tire = new T.MeshStandardMaterial({ color: 0x0a0a0b, roughness: 0.92, envMapIntensity: 0.2 });
    const rimM = new T.MeshStandardMaterial({ color: 0xb7bcc3, roughness: 0.25, metalness: 0.9 });
    const led = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeaf4ff, emissiveIntensity: 1.6 });
    const red = new T.MeshStandardMaterial({ color: 0x8a0a0a, emissive: 0xff2a1a, emissiveIntensity: 0.9 });

    const car = new T.Group(); scene.add(car);
    const box = (w, h, d, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); car.add(o); return o; };

    /* ----- Carrocería: perfil lateral extruido ----- */
    const WB = 1.36, WY = 0.4, AR = 0.47;
    const s = new T.Shape();
    s.moveTo(-2.22, 0.33);
    s.lineTo(-WB - AR, 0.33); s.lineTo(-WB - AR, WY); s.absarc(-WB, WY, AR, Math.PI, 0, true); s.lineTo(-WB + AR, 0.33);
    s.lineTo(WB - AR, 0.33); s.lineTo(WB - AR, WY); s.absarc(WB, WY, AR, Math.PI, 0, true); s.lineTo(WB + AR, 0.33);
    s.lineTo(2.18, 0.33); s.lineTo(2.3, 0.5); s.lineTo(2.3, 0.76); s.lineTo(2.2, 0.95);
    s.lineTo(1.15, 1.07); s.lineTo(0.32, 1.5); s.lineTo(0.12, 1.56); s.lineTo(-1.7, 1.52);
    s.lineTo(-2.06, 1.42); s.lineTo(-2.22, 1.08); s.lineTo(-2.27, 0.92); s.lineTo(-2.28, 0.5);
    s.closePath();
    const BW = 1.7;
    const bodyG = new T.ExtrudeGeometry(s, { depth: BW, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 5, curveSegments: 20 });
    bodyG.translate(0, 0, -BW / 2);
    car.add(new T.Mesh(bodyG, paint));

    /* ----- Vidrios ----- */
    const g = new T.Shape();
    g.moveTo(1.2, 1.15); g.lineTo(0.42, 1.55); g.lineTo(-1.76, 1.5); g.lineTo(-2.21, 1.15); g.closePath();
    const glassG = new T.ExtrudeGeometry(g, { depth: 1.9, bevelEnabled: false });
    glassG.translate(0, 0, -0.95);
    car.add(new T.Mesh(glassG, glass));
    box(0.09, 0.42, 1.93, paint, -0.5, 1.34, 0);       // pilar B
    box(0.12, 0.34, 1.93, paint, -1.6, 1.3, 0);        // pilar C

    /* ----- Detalles ----- */
    box(1.84, 0.14, 1.9, black, 0, 0.42, 0);           // estribos
    box(0.08, 0.3, 1.5, black, 2.31, 0.5, 0);          // parachoques delantero bajo
    box(0.08, 0.3, 1.5, black, -2.32, 0.5, 0);         // parachoques trasero bajo
    box(0.05, 0.2, 1.05, black, 2.3, 0.72, 0);         // parrilla
    box(0.02, 0.02, 1.02, chrome, 2.33, 0.8, 0);
    box(0.02, 0.02, 1.02, chrome, 2.33, 0.67, 0);
    for (const z of [-0.62, 0.62]) {
      box(0.1, 0.07, 0.38, led, 2.22, 0.9, z);         // faros
      box(0.06, 0.1, 0.34, red, -2.27, 1.0, z * 1.1);  // stops
      box(0.2, 0.11, 0.16, paint, 0.9, 1.17, z * 1.63);// retrovisores
      box(1.9, 0.04, 0.05, chrome, -0.78, 1.62, z * 1.13); // barras de techo
    }
    box(0.04, 0.03, 1.1, red, -2.29, 1.08, 0);         // franja trasera

    /* ----- Pasos de rueda negros ----- */
    for (const x of [-WB, WB]) {
      const a = new T.Shape(); a.absarc(x, WY, AR + 0.09, Math.PI, 0, true); a.lineTo(x + AR, WY); a.absarc(x, WY, AR, 0, Math.PI, false); a.closePath();
      const ag = new T.ExtrudeGeometry(a, { depth: 1.94, bevelEnabled: false, curveSegments: 24 }); ag.translate(0, 0, -0.97);
      car.add(new T.Mesh(ag, black));
    }

    /* ----- Ruedas ----- */
    function wheel(x, z) {
      const w = new T.Group();
      const t = new T.Mesh(new T.CylinderGeometry(0.38, 0.38, 0.26, 40), tire); t.rotation.x = Math.PI / 2; w.add(t);
      const r = new T.Mesh(new T.CylinderGeometry(0.26, 0.26, 0.27, 32), rimM); r.rotation.x = Math.PI / 2; w.add(r);
      const side = z > 0 ? 1 : -1;
      for (let i = 0; i < 5; i++) {
        const sp = new T.Mesh(new T.BoxGeometry(0.05, 0.2, 0.03), chrome);
        sp.position.set(Math.sin(i * 1.2566) * 0.11, Math.cos(i * 1.2566) * 0.11, side * 0.135); sp.rotation.z = -i * 1.2566; w.add(sp);
      }
      const hub = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.28, 16), black); hub.rotation.x = Math.PI / 2; w.add(hub);
      w.position.set(x, WY, z); car.add(w);
    }
    for (const x of [-WB, WB]) for (const z of [-0.86, 0.86]) wheel(x, z);

    /* ----- Sombra en el piso ----- */
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const cx = cv.getContext('2d'), gr = cx.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
    const sh = new T.Mesh(new T.PlaneGeometry(6.4, 3.4), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.015; scene.add(sh);
    car.position.y = 0.0;

    /* ----- Controles ----- */
    const ctl = new T.OrbitControls(camera, renderer.domElement);
    ctl.target.set(0, 0.8, 0);
    ctl.enablePan = false; ctl.enableDamping = true; ctl.dampingFactor = 0.08;
    
    ctl.minPolarAngle = 0.55; ctl.maxPolarAngle = 1.48;
    ctl.autoRotate = true; ctl.autoRotateSpeed = 1.1;
    let idle;
    ctl.addEventListener('start', () => { ctl.autoRotate = false; clearTimeout(idle); });
    ctl.addEventListener('end', () => { clearTimeout(idle); idle = setTimeout(() => { ctl.autoRotate = true; }, 8000); });
    ctl.update();

    function resize() {
      const w = el.clientWidth || 1, h = el.clientHeight || 1;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      // Distancia para que el auto (≈5,4 m con márgenes) quepa a lo ancho de la tarjeta.
      const hf = 2 * Math.atan(Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
      const d = Math.max(9, 2.9 / Math.tan(hf / 2));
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
      if (paused || document.hidden || t - last < 33) return;
      last = t; ctl.update(); renderer.render(scene, camera);
    }
    requestAnimationFrame(loop);
    return { pause(v) { paused = !!v; }, setColor(hex) { paint.color.set(hex); } };
  }
  window.G01Car = { mount };
})();
