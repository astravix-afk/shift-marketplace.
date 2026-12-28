import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Build the object once. Motion only changes transforms, uniforms and materials.
export function studio(canvas, kind, ink, title) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.1, 100);
  camera.position.z = 9;
  const root = new T.Group();
  scene.add(root);
  const ambient = new T.HemisphereLight(0xfff9f5, 0x958fa3, 1.35);
  scene.add(ambient);
  for (const [x, y, z, power, color] of [
    [-4, 6, 3, 2.1, 0xfff7ed],
    [2, 3, -4, 3, 0xf4f6ff],
    [4, 1, 1, 0.55, 0xffffff],
  ]) {
    let l = new T.DirectionalLight(color, power);
    l.position.set(x, y, z);
    scene.add(l);
  }
  // Softboxes reflected in the polished surfaces.
  let env = document.createElement("canvas");
  env.width = 512;
  env.height = 256;
  const ctx = env.getContext("2d");
  ctx.fillStyle = "#343338";
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = "white";
  for (const r of [
    [0, 0, 512, 68],
    [80, 60, 20, 110],
    [210, 80, 100, 50],
    [400, 80, 20, 140],
    [340, 120, 5, 64],
  ])
    ctx.fillRect(...r);
  const texture = new T.CanvasTexture(env);
  texture.mapping = T.EquirectangularReflectionMapping;
  texture.colorSpace = T.SRGBColorSpace;
  scene.environment = texture;
  const mat = (color, metalness = 0, roughness = 0.38) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const chrome = mat("#dbd9dc", 0.92, 0.2),
    black = mat("#202127", 0.22),
    gold = mat("#e6b472", 0.86, 0.23),
    white = mat("#f5f1ee", 0.1),
    soft = mat("#baaeca", 0.04, 0.65),
    paint = mat("#e0d6e8", 0.28, 0.23),
    accent = mat(ink, 0.17);
  const pi = Math.PI,
    half = pi / 2;
  function place(parent, obj, x = 0, y = 0, z = 0) {
    parent.add(obj);
    obj.position.set(x, y, z);
    return obj;
  }
  const group = (p, ...xyz) => place(p, new T.Group(), ...xyz);
  const add = (p, g, m, ...xyz) => place(p, new T.Mesh(g, m), ...xyz);
  const box = (p, m, w, h, d, r, ...xyz) =>
    add(p, new RoundedBoxGeometry(w, h, d, 3, r), m, ...xyz);
  const disc = (p, m, r, h, ...xyz) =>
    add(p, new T.CylinderGeometry(r, r, h, 72), m, ...xyz);
  const ell = (p, m, w, h, d, ...xyz) => {
    let a = add(p, new T.SphereGeometry(1, 40, 28), m, ...xyz);
    a.scale.set(w, h, d);
    return a;
  };
  const ring = (p, m, r, s, ...xyz) =>
    add(p, new T.TorusGeometry(r, s, 24, 80), m, ...xyz);
  const beats = [];
  let yaw = -0.5,
    pitch = 0.28,
    roll = 0,
    turn = 2.3,
    size = 1;
  function label(p, word, w, h, y, z, color = "#231b18") {
    let c = document.createElement("canvas");
    c.width = 768;
    c.height = 256;
    let a = c.getContext("2d");
    a.textAlign = "center";
    a.fillStyle = color;
    a.font = "120px Georgia";
    a.fillText(word, 384, 168, 730);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    add(
      p,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ transparent: true, map }),
      0,
      y,
      z,
    );
  }
  if (kind === "headphones") {
    yaw = -0.74;
    roll = -0.2;
    turn = 3.22;
    size = 0.89;
    for (let k = 0; k < 6; k++) {
      const path = new T.CatmullRomCurve3(
        Array.from({ length: 45 }, (_, j) => {
          let a = (j * pi) / 44;
          return new T.Vector3(
            1.39 * Math.cos(a),
            0.12 + 1.58 * Math.sin(a),
            k * 0.078 - 0.195,
          );
        }),
      );
      add(
        root,
        new T.TubeGeometry(path, 70, 0.087, 16, false),
        k === 0 || k === 5 ? chrome : paint,
      );
    }
    for (const side of [-1, 1]) {
      let ear = group(root, side * 1.35, -0.78);
      ear.rotation.z = side * 0.18;
      let mount = box(
        ear,
        chrome,
        0.16,
        1.16,
        0.16,
        0.07,
        side * 0.16,
        0.62,
        0,
      );
      let pad = ring(ear, soft, 0.63, 0.212, -side * 0.24, 0, 0);
      pad.rotation.y = half;
      pad.scale.y = 1.24;
      const driver = disc(ear, black, 0.66, 0.12, 0, 0, 0);
      driver.rotation.z = half;
      driver.scale.x = 1.23;
      let face = group(ear, side * 0.16);
      ell(face, paint, 0.27, 0.99, 0.82);
      let trim = ring(face, chrome, 0.8, 0.019, side * 0.05);
      trim.rotation.y = half;
      trim.scale.y = 1.21;
      let logo = disc(face, chrome, 0.195, 0.018, side * 0.268);
      logo.rotation.z = half;
      for (let j = 0; j < 4; j++) {
        let wire = ring(
          ear,
          j % 2 ? gold : chrome,
          0.17 + j * 0.105,
          0.022,
          side * 0.08,
        );
        wire.rotation.y = half;
      }
      for (let j = 0; j < 6; j++)
        ell(face, black, 0.025, 0.02, 0.02, side * 0.18, -0.69, (j - 3) * 0.07);
      beats.push((a, b) => {
        face.position.x = side * (0.16 + 0.82 * b);
        pad.position.x = -side * (0.24 + 0.58 * b);
        mount.position.y = 0.62 + 0.13 * a;
      });
    }
  } else if (kind === "pods") {
    yaw = -0.36;
    pitch = 0.42;
    roll = -0.14;
    turn = 1.35;
    paint.color.set("#48494a");
    box(root, paint, 3.12, 1.5, 1.94, 0.55, 0, -0.84);
    box(root, black, 2.99, 0.2, 1.77, 0.095, 0, -0.17);
    box(
      root,
      new T.MeshBasicMaterial({ color: ink }),
      0.28,
      0.04,
      0.02,
      0.01,
      0,
      -0.66,
      0.972,
    );
    const lid = group(root, 0, -0.07, -0.8);
    box(lid, paint, 3.1, 0.87, 1.91, 0.42, 0, 0.44, 0.8);
    box(lid, black, 2.94, 0.08, 1.76, 0.04, 0, 0.02, 0.8);
    beats.push((a) => (lid.rotation.x = -1.88 * a));
    for (let s of [-1, 1]) {
      let bud = group(root, 0.68 * s, -0.53);
      ell(bud, white, 0.48, 0.44, 0.53);
      box(bud, white, 0.28, 0.95, 0.34, 0.14, s * 0.25, -0.49, 0.23);
      disc(bud, chrome, 0.13, 0.05, s * 0.25, -0.96, 0.23);
      ell(bud, black, 0.2, 0.05, 0.08, 0, 0.42, 0);
      ell(bud, black, 0.24, 0.25, 0.26, -s * 0.42, 0.02, -0.06);
      beats.push((a, b) => {
        bud.position.y = -0.53 + 0.6 * a + 1.3 * b;
        bud.rotation.z = s * b * 0.55;
        bud.rotation.y = b * s;
      });
    }
  } else if (kind === "bottle" || kind === "dropper") {
    let oil = kind === "dropper";
    pitch = 0.11;
    yaw = -0.29;
    turn = 2 * pi;
    roll = oil ? 0.12 : -0.09;
    paint.color.set(oil ? "#bd5621" : "#e29c90");
    paint.metalness = 0.48;
    paint.roughness = 0.13;
    if (oil) {
      disc(root, paint, 0.79, 1.92, 0, -0.56);
      ell(root, paint, 0.79, 0.36, 0.79, 0, 0.39);
      disc(root, gold, 0.78, 0.05, 0, -1.52);
      box(root, white, 0.93, 0.85, 0.012, 0.005, 0, -0.5, 0.792);
    } else {
      box(root, paint, 2.33, 2.37, 1.21, 0.22, 0, -0.4);
      box(root, gold, 2.19, 0.06, 1.04, 0.03, 0, -1.54);
      box(root, white, 1.68, 1.19, 0.018, 0.009, 0, -0.38, 0.607);
    }
    label(
      root,
      title,
      oil ? 0.86 : 1.56,
      oil ? 0.32 : 0.55,
      -0.39,
      oil ? 0.806 : 0.62,
    );
    disc(root, gold, 0.37, 0.25, 0, 0.8);
    disc(root, chrome, 0.19, 0.36, 0, 1);
    const cap = group(root, 0, 0.91);
    disc(cap, oil ? gold : black, oil ? 0.42 : 0.67, 0.62, 0, 0.34);
    disc(cap, gold, oil ? 0.43 : 0.68, 0.05, 0, 0.05);
    if (oil) {
      ell(cap, accent, 0.24, 0.49, 0.24, 0, 0.7);
      disc(cap, white, 0.056, 0.95, 0, -0.49);
    } else
      for (let j = 0; j < 56; j++)
        disc(
          cap,
          black,
          0.023,
          0.55,
          0.672 * Math.sin((j * pi) / 28),
          0.35,
          0.672 * Math.cos((j * pi) / 28),
        );
    beats.push((a, b) => {
      cap.position.y = 0.91 + 0.78 * a + 0.33 * b;
      cap.rotation.y = 3 * a;
      cap.rotation.z = -0.22 * b;
      cap.position.x = 0.35 * b;
    });
  } else if (kind === "chair") {
    paint.color.set("#a8b22e");
    paint.roughness = 0.92;
    paint.metalness = 0;
    turn = 3.4;
    box(root, paint, 2.26, 0.8, 2.34, 0.39, 0, -0.63);
    const back = box(root, paint, 2.29, 2.25, 0.82, 0.41, 0, 0.17, -0.88);
    back.rotation.x = -0.14;
    beats.push((a, b) => (back.position.y = 0.17 + 0.72 * b));
    for (let s of [-1, 1]) {
      const arm = box(root, paint, 0.8, 1.58, 2.46, 0.4, s * 1.29, -0.32);
      arm.rotation.z = -s * 0.11;
      for (let j of [-1, 1])
        disc(root, chrome, 0.145, 0.3, s * 1.18, -1.16, j * 0.89);
      beats.push((a, b) => (arm.position.x = s * (1.29 + 0.68 * b)));
    }
  } else if (kind === "terrain") {
    yaw = 0.4;
    pitch = 0.65;
    size = 0.91;
    const geo = new T.PlaneGeometry(4, 3.6, 90, 90);
    geo.rotateX(-half);
    let attr = geo.attributes.position;
    for (let i = 0; i < attr.count; i++) {
      let x = attr.getX(i),
        z = attr.getZ(i);
      attr.setY(
        i,
        1.4 * Math.exp(-1.9 * (x + 0.48 * Math.sin(3 * z)) ** 2 - z * z * 0.4) +
          0.13 * Math.sin(5 * x + z) * Math.cos(5 * z) +
          0.044 * Math.cos(18 * x + z) * Math.sin(12 * z) -
          0.49,
      );
    }
    geo.computeVertexNormals();
    const land = group(root);
    add(land, geo, mat("#267261"));
    const mesh = add(
      land,
      geo,
      new T.MeshBasicMaterial({
        wireframe: true,
        color: ink,
        transparent: true,
        opacity: 0.34,
      }),
      0,
      0.01,
    );
    beats.push((a, b, n) => {
      land.scale.y = 0.6 + 0.88 * a;
      mesh.material.opacity = 0.26 + 0.54 * b;
      root.rotation.x += n === 2 ? 0.91 : n === 1 ? -0.38 : 0;
    });
  } else if (kind === "deck") {
    pitch = 0.91;
    turn = 2.9;
    box(root, black, 3.85, 0.35, 3.14, 0.14);
    let vinyl = group(root, -0.35, 0.25);
    disc(vinyl, chrome, 1.4, 0.13);
    disc(vinyl, black, 1.36, 0.074, 0, 0.09);
    for (let j = 0; j < 17; j++)
      ring(vinyl, mat("#3a393c"), 0.55 + j * 0.047, 0.005, 0, 0.13).rotation.x =
        half;
    disc(vinyl, accent, 0.44, 0.01, 0, 0.135);
    disc(vinyl, chrome, 0.055, 0.14, 0, 0.14);
    disc(root, chrome, 0.23, 0.3, 1.51, 0.28, -1.12);
    const needle = group(root, 1.51, 0.47, -1.12);
    box(needle, chrome, 0.064, 0.064, 2.22, 0.03, 0, 0, 1.11);
    box(needle, accent, 0.19, 0.16, 0.34, 0.04, 0, 0, 2.26);
    beats.push((a, b) => {
      needle.rotation.y = -0.24 - 0.36 * a;
      vinyl.position.y = 0.25 + 0.6 * b;
      needle.position.y = 0.47 + 0.6 * b;
    });
  } else if (kind === "shelf") {
    paint.color.set("#ca5632");
    for (let j = 0; j < 4; j++) {
      let board = box(root, paint, 3.2, 0.09, 1.12, 0.035, 0, (j - 1.5) * 0.9);
      beats.push(
        (a, b) => (board.position.y = (j - 1.5) * (0.9 + 0.44 * (1 - b) * a)),
      );
    }
    for (let j = 0; j < 3; j++)
      for (const s of [-1, 1, 0]) {
        let x = s * 1.46 + (!s ? (j % 2) - 0.5 : 0);
        let side = box(root, paint, 0.08, 0.88, 1.1, 0.035, x, (j - 1) * 0.9);
        beats.push((a, b) => {
          side.position.y = (j - 1) * (0.9 + 0.44 * a * (1 - b));
          side.position.z = (j - 1 + s) * a * (1 - b) * 0.69;
        });
      }
  } else {
    const tower = kind === "tower";
    pitch = tower ? 0.4 : 0.69;
    yaw = 0.62;
    for (let j = -2; j <= 2; j++) {
      const layer = group(root, 0, j * 0.51);
      box(layer, tower ? white : accent, 2.46, 0.14, 2.46, 0.062);
      if (tower) {
        box(layer, mat("#52647b", 0.68, 0.15), 2.1, 0.37, 2.1, 0.02, 0, 0.255);
        for (let s of [-1, 1])
          for (let i = -4; i <= 4; i++)
            box(
              layer,
              white,
              0.039,
              0.37,
              0.04,
              0.01,
              i * 0.25,
              0.255,
              s * 1.06,
            );
      } else {
        box(layer, black, 2.28, 0.19, 2.28, 0.08, 0, 0.14);
        for (let i = -6; i <= 6; i++)
          box(layer, chrome, 0.075, 0.09, 0.15, 0.02, i * 0.145, 0.14, 1.1);
      }
      beats.push((a, b) => {
        layer.position.y = j * (0.51 + 0.36 * a * (1 - b));
        layer.rotation.y = j * (tower ? 0.26 : 0.59) * a * (1 - b);
      });
    }
  }
  const palettes = {
    chair: ["#abb732", "#bd583d", "#203961"],
    shelf: ["#ca5632", "#174631", "#f2eedb"],
    pods: ["#48494a", "#eeeeeb", "#ed5628"],
    bottle: ["#e29c90", "#886044", "#f5b43a"],
    dropper: ["#c67c62", "#c3983e", "#832e3a"],
  };
  let width, height;
  return (a, b, n, dx, dy) => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (width !== w || height !== h) {
      width = w;
      height = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    root.rotation.set(
      pitch + dy + 0.18 * Math.sin(a * pi),
      yaw + dx + turn * (a * 0.45 + b * 0.55),
      roll * (1 - a),
    );
    root.scale.setScalar(
      size * Math.min(1, camera.aspect * 1.16) * (1 - 0.17 * b),
    );
    root.position.y = ["pods", "dropper", "bottle"].includes(kind)
      ? 0.33 - 0.59 * a
      : 0;
    if (palettes[kind]) paint.color.set(palettes[kind][n]);
    for (const move of beats) move(a, b, n);
    renderer.render(scene, camera);
  };
}
