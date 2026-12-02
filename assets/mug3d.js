/* HacMug3D — a real 3D mug viewer for the store.
   A mug is built from a cylinder (the artwork wrapped around it as a
   texture), an inner wall, a rim, a base and a C-shaped handle, and the
   shopper drags it to spin it smoothly — a real model, not photos.
   The artwork is Lorraine's own flat print file (assets/artwork/);
   the body colour comes from the colour swatch the shopper picks.

   Usage (from app.js, only on mug product pages):
     HacMug3D.init(container, config, colourHex, assetV)
       config: { art, span, vTop, vBottom, twoTone, size, accent }
         art     - artwork image URL (assets/artwork/*.png)
         span    - how far the print wraps, in degrees (calibrated
                   against the real Printify mockups per mug)
         vTop/vBottom - print band, as fractions of the mug height
                   measured from the rim (0) to the base (1)
         twoTone - true for the two-tone mugs (white body, coloured
                   interior + handle); false otherwise
         size    - "11oz" or "15oz" (drives the proportions)
         accent  - the two-tone accent colour name (e.g. "Pink")
         accentHex - the two-tone accent colour hex (set by app.js
                   from the swatch, so the interior/handle/rim match
                   the colour on first load, not just after a change)
       colourHex - the mug body colour, e.g. "#000000"
       assetV    - cache-buster for the vendored three.js
     Returns a viewer { setColour, setAngle, setSize, pause, resume,
     dispose } or null when WebGL / three.js is unavailable (the page
     then falls back to the photo gallery).
*/
(function (global) {
  "use strict";
  var threePromise = null;
  var reducedMotion = false;
  try {
    reducedMotion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) { /* ignore */ }

  function loadThree(assetV) {
    if (global.THREE) return Promise.resolve(global.THREE);
    if (threePromise) return threePromise;
    threePromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "assets/three.min.js?v=" + assetV;
      s.onload = function () { resolve(global.THREE); };
      s.onerror = function () { reject(new Error("three.js failed to load")); };
      document.head.appendChild(s);
    });
    return threePromise;
  }

  function hexToRgb(hex) {
    var h = (hex || "#ffffff").replace("#", "");
    if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join("");
    var n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function init(container, config, colourHex, assetV) {
    var canvas = container.querySelector("canvas");
    if (!canvas) return null;
    var viewer = {
      container: container, config: config, colourHex: colourHex,
      rotation: Math.PI, targetRotation: null, velocity: 0,
      dragging: false, lastX: 0, lastInteraction: 0, userInteracted: false, disposed: false,
      paused: false, raf: 0, three: null, renderer: null, scene: null,
      camera: null, group: null, bodyMat: null, accentMat: null,
      texture: null, textureCanvas: null, artImage: null, artLoaded: false,
      size: config.size || "11oz", lastReportedAngle: null
    };

    /* ---- mug proportions (11oz diameter = 2 units) ---- */
    function dims() {
      /* Real mug proportions: 11oz is 3.75" tall on a 3.2" diameter
         (H/D 1.17), 15oz is 4.4" on 3.5" (H/D 1.26) — with the 11oz
         diameter as 2 units. (v368 used half the height: a squat band.) */
      if (viewer.size === "15oz") return { R: 1.094, H: 2.75 };
      return { R: 1.0, H: 2.34 };
    }

    /* ---- the print texture: body colour + the artwork wrapped ---- */
    function drawTexture() {
      var cv = viewer.textureCanvas;
      var ctx = cv.getContext("2d");
      var W = cv.width, H = cv.height;
      var body = hexToRgb(viewer.colourHex);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgb(" + body.r + "," + body.g + "," + body.b + ")";
      ctx.fillRect(0, 0, W, H);
      if (viewer.artImage) {
        var span = config.span || 270;
        var w = (span / 360) * W;
        var x = (W - w) / 2; /* centred on u=0.5 (the back in local space) */
        var y = (config.vTop || 0) * H;
        var h = ((config.vBottom || 1) - (config.vTop || 0)) * H;
        ctx.drawImage(viewer.artImage, x, y, w, h);
      }
      if (viewer.texture) viewer.texture.needsUpdate = true;
    }

    function buildScene(THREE) {
      var d = dims();
      var R = d.R, H = d.H;
      viewer.three = THREE;
      var renderer = new THREE.WebGLRenderer({
        canvas: canvas, antialias: true, alpha: true
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      viewer.renderer = renderer;
      var scene = new THREE.Scene();
      viewer.scene = scene;
      var camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      camera.position.set(0, H * 1.05, 5.2);
      camera.lookAt(0, H * 0.20, 0);
      viewer.camera = camera;
      scene.add(new THREE.AmbientLight(0xffffff, 0.55));
      var key = new THREE.DirectionalLight(0xffffff, 1.15);
      key.position.set(2.5, 3, 4);
      scene.add(key);
      var fill = new THREE.DirectionalLight(0xffffff, 0.35);
      fill.position.set(-3, 1, 2);
      scene.add(fill);
      var rimLight = new THREE.DirectionalLight(0xffffff, 0.5);
      rimLight.position.set(-2, 2, -3);
      scene.add(rimLight);

      var group = new THREE.Group();
      viewer.group = group;
      scene.add(group);
      group.rotation.y = viewer.rotation;

      viewer.textureCanvas = document.createElement("canvas");
      viewer.textureCanvas.width = 2048;
      viewer.textureCanvas.height = 1024;
      drawTexture();
      viewer.texture = new THREE.CanvasTexture(viewer.textureCanvas);
      viewer.texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      viewer.texture.colorSpace = THREE.SRGBColorSpace;
      viewer.bodyMat = new THREE.MeshStandardMaterial({
        map: viewer.texture, roughness: 0.32, metalness: 0
      });
      var accentHex = config.twoTone ? (config.accentHex || "#ffffff")
        : viewer.colourHex;
      viewer.accentMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(accentHex), roughness: 0.32, metalness: 0
      });
      /* Outer wall: the artwork texture. u=0 is the front (+Z); the
         artwork is drawn centred on u=0.5 (the back in local space),
         and the group starts rotated 180 degrees so it faces the
         camera. The handle sits opposite the artwork, at +Z local. */
      var outer = new THREE.Mesh(
        new THREE.CylinderGeometry(R, R, H, 64, 1, true), viewer.bodyMat);
      outer.position.y = H / 2;
      group.add(outer);
      /* Inner wall + inner base (the inside of the mug). */
      var inner = new THREE.Mesh(
        new THREE.CylinderGeometry(R * 0.93, R * 0.93, H * 0.96, 64, 1, true),
        viewer.accentMat);
      inner.material.side = THREE.BackSide;
      inner.position.y = H / 2 + H * 0.015;
      group.add(inner);
      var innerBase = new THREE.Mesh(
        new THREE.CircleGeometry(R * 0.93, 48), viewer.accentMat);
      innerBase.rotation.x = -Math.PI / 2;
      innerBase.position.y = H * 0.04;
      group.add(innerBase);
      /* Rim lip. */
      var rim = new THREE.Mesh(
        new THREE.TorusGeometry(R, 0.028, 12, 64), viewer.accentMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = H;
      group.add(rim);
      /* Handle: a half-torus tube in the YZ plane, bulging to +Z
         (opposite the artwork), attached top and bottom. */
      var pts = [];
      var cy = H * 0.53, ha = H * 0.225, hb = 0.45;
      for (var i = 0; i <= 16; i++) {
        var t = (i / 16) * Math.PI;
        pts.push(new THREE.Vector3(0, cy + ha * Math.cos(t),
          R - 0.02 + hb * Math.sin(t)));
      }
      var curve = new THREE.CatmullRomCurve3(pts);
      var handle = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 32, 0.10, 12, false),
        viewer.accentMat);
      group.add(handle);
      /* Base disc (seen from below). */
      var base = new THREE.Mesh(
        new THREE.CircleGeometry(R * 0.98, 48), viewer.accentMat);
      base.rotation.x = Math.PI / 2;
      base.position.y = 0.005;
      group.add(base);
      resize();
    }

    function resize() {
      if (!viewer.renderer || viewer.disposed) return;
      var w = viewer.container.clientWidth || 320;
      var h = viewer.container.clientHeight || w;
      viewer.renderer.setSize(w, h, false);
      viewer.camera.aspect = w / h;
      viewer.camera.updateProjectionMatrix();
    }

    var lastT = 0;
    function loop(t) {
      if (viewer.disposed || viewer.paused) return;
      /* The page moved on (the canvas left the document) — clean up. */
      if (!document.body.contains(canvas)) { viewer.dispose(); return; }
      viewer.raf = requestAnimationFrame(loop);
      var dt = lastT ? Math.min((t - lastT) / 16.7, 3) : 1;
      lastT = t;
      if (viewer.targetRotation !== null) {
        /* Animated turn to a preset angle (shortest way round). */
        var diff = viewer.targetRotation - viewer.rotation;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        viewer.rotation += diff * 0.12 * dt;
        if (Math.abs(diff) < 0.005) {
          viewer.rotation = viewer.targetRotation;
          viewer.targetRotation = null;
        }
      } else if (!viewer.dragging) {
        if (viewer.velocity !== 0) {
          viewer.rotation += viewer.velocity * dt;
          viewer.velocity *= Math.pow(0.94, dt);
          if (Math.abs(viewer.velocity) < 0.0005) viewer.velocity = 0;
        } else if (!reducedMotion && !viewer.userInteracted) {
          viewer.rotation += 0.0015 * dt; /* gentle auto-spin until the shopper takes over */
        }
      }
      if (viewer.group) viewer.group.rotation.y = viewer.rotation;
      /* Keep the Front/Right/Back/Left preset buttons in sync after a
         drag: once the mug has settled near a preset angle, report it
         (only after the shopper has taken over, so the gentle
         auto-spin before first touch does not move the highlight). */
      if (viewer.onAngleChange && viewer.userInteracted && !viewer.dragging &&
          viewer.targetRotation === null && Math.abs(viewer.velocity) < 0.001) {
        var deg = ((Math.PI - viewer.rotation) * 180 / Math.PI) % 360;
        if (deg < 0) deg += 360;
        var best = null, bestDist = 5;
        [0, 90, 180, 270].forEach(function (preset) {
          var dd = Math.abs(deg - preset);
          if (dd > 180) dd = 360 - dd;
          if (dd <= bestDist) { bestDist = dd; best = preset; }
        });
        if (best !== viewer.lastReportedAngle) {
          viewer.lastReportedAngle = best;
          viewer.onAngleChange(best);
        }
      }
      viewer.renderer.render(viewer.scene, viewer.camera);
    }

    function onPointerDown(e) {
      if (viewer.disposed) return;
      viewer.userInteracted = true;
      viewer.dragging = true;
      viewer.lastX = e.clientX;
      viewer.velocity = 0;
      viewer.targetRotation = null;
      viewer.lastInteraction = performance.now();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* no-op */ }
      canvas.classList.add("dragging");
    }
    function onPointerMove(e) {
      if (!viewer.dragging || viewer.disposed) return;
      var dx = e.clientX - viewer.lastX;
      viewer.lastX = e.clientX;
      /* Drag right shows the mug's right side (front -> right -> back). */
      viewer.rotation -= dx * 0.011;
      viewer.velocity = -dx * 0.011;
      viewer.lastInteraction = performance.now();
    }
    function endDrag(e) {
      if (!viewer.dragging) return;
      viewer.dragging = false;
      viewer.lastInteraction = performance.now();
      canvas.classList.remove("dragging");
    }

    viewer.setColour = function (colourHex, accentHex) {
      viewer.colourHex = colourHex;
      if (accentHex) viewer.config.accentHex = accentHex;
      if (!viewer.bodyMat) return;
      if (!config.twoTone) {
        viewer.accentMat.color.set(new viewer.three.Color(colourHex));
      } else if (accentHex) {
        viewer.accentMat.color.set(new viewer.three.Color(accentHex));
      }
      drawTexture();
    };
    viewer.setAngle = function (deg) {
      /* deg: 0 = front, 90 = right side, 180 = back, 270 = left side. */
      viewer.userInteracted = true;
      var base = Math.PI;
      viewer.targetRotation = base - (deg * Math.PI / 180);
      viewer.lastInteraction = performance.now();
    };
    viewer.setSize = function (size) {
      if (viewer.size === size || !viewer.three) return;
      viewer.size = size;
      /* Rebuild the model at the new proportions. */
      var d = dims();
      var R = d.R, H = d.H;
      var group = viewer.group;
      while (group.children.length) {
        var child = group.children.pop();
        if (child.geometry) child.geometry.dispose();
      }
      viewer.camera.position.set(0, H * 1.05, 5.2);
      viewer.camera.lookAt(0, H * 0.20, 0);
      var outer = new viewer.three.Mesh(
        new viewer.three.CylinderGeometry(R, R, H, 64, 1, true),
        viewer.bodyMat);
      outer.position.y = H / 2;
      group.add(outer);
      var inner = new viewer.three.Mesh(
        new viewer.three.CylinderGeometry(R * 0.93, R * 0.93, H * 0.96, 64, 1, true),
        viewer.accentMat);
      inner.material.side = viewer.three.BackSide;
      inner.position.y = H / 2 + H * 0.015;
      group.add(inner);
      var innerBase = new viewer.three.Mesh(
        new viewer.three.CircleGeometry(R * 0.93, 48), viewer.accentMat);
      innerBase.rotation.x = -Math.PI / 2;
      innerBase.position.y = H * 0.04;
      group.add(innerBase);
      var rim = new viewer.three.Mesh(
        new viewer.three.TorusGeometry(R, 0.028, 12, 64), viewer.accentMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = H;
      group.add(rim);
      var pts = [];
      var cy = H * 0.53, ha = H * 0.225, hb = 0.45;
      for (var i = 0; i <= 16; i++) {
        var t = (i / 16) * Math.PI;
        pts.push(new viewer.three.Vector3(0, cy + ha * Math.cos(t),
          R - 0.02 + hb * Math.sin(t)));
      }
      var curve = new viewer.three.CatmullRomCurve3(pts);
      group.add(new viewer.three.Mesh(
        new viewer.three.TubeGeometry(curve, 32, 0.10, 12, false),
        viewer.accentMat));
      var base = new viewer.three.Mesh(
        new viewer.three.CircleGeometry(R * 0.98, 48), viewer.accentMat);
      base.rotation.x = Math.PI / 2;
      base.position.y = 0.005;
      group.add(base);
    };
    viewer.pause = function () {
      viewer.paused = true;
      if (viewer.raf) { cancelAnimationFrame(viewer.raf); viewer.raf = 0; }
    };
    viewer.resume = function () {
      if (viewer.disposed || !viewer.renderer) return;
      if (!viewer.paused) return;
      viewer.paused = false;
      lastT = 0;
      viewer.raf = requestAnimationFrame(loop);
    };
    viewer.dispose = function () {
      viewer.disposed = true;
      viewer.pause();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", endDrag);
      canvas.removeEventListener("pointercancel", endDrag);
      if (viewer.renderer) viewer.renderer.dispose();
      if (viewer.texture) viewer.texture.dispose();
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    viewer.lastInteraction = performance.now();

    /* Load the artwork, then build the scene. */
    var img = new Image();
    img.onload = function () {
      viewer.artImage = img;
      viewer.artLoaded = true;
      if (viewer.textureCanvas) drawTexture();
    };
    img.onerror = function () { /* mug still renders, plain coloured */ };
    img.src = config.art;

    loadThree(assetV).then(function (THREE) {
      if (viewer.disposed) return;
      try {
        buildScene(THREE);
        if (viewer.artLoaded) drawTexture();
        viewer.raf = requestAnimationFrame(loop);
        if (typeof ResizeObserver !== "undefined") {
          viewer.ro = new ResizeObserver(resize);
          viewer.ro.observe(viewer.container);
        } else {
          window.addEventListener("resize", resize);
        }
      } catch (err) {
        viewer.failed = true;
        if (viewer.onFail) viewer.onFail(err);
      }
    }).catch(function () {
      viewer.failed = true;
      if (viewer.onFail) viewer.onFail(new Error("three.js unavailable"));
    });
    return viewer;
  }

  global.HacMug3D = { init: init };
})(window);
