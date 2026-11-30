/**
 * Cena Three.js do anel demonstrativo — modelo PROCEDURAL (não é foto nem GLB de produto real).
 * Aro por revolução de um perfil arredondado, pedra lapidada (coroa + pavilhão facetados),
 * garras, cesta, luz de estúdio, ambiente HDR gerado (RoomEnvironment) e sombra de contato.
 */
import type * as THREE_NS from "three";

export type Acabamento = "dourado" | "prateado" | "rose";
export type Pedra = "cristal" | "azul";

export const CORES_METAL: Record<Acabamento, string> = {
  dourado: "#D8B27A",
  prateado: "#D5D8DD",
  rose: "#E1A58F",
};

type Opcoes = {
  host: HTMLElement;
  tema: "escuro" | "claro";
  acabamento: Acabamento;
  pedra: Pedra;
  reduzido: boolean;
  toque: boolean;
  aoPronto?: () => void;
};

export type ControleAnel = {
  girar: (graus: number) => void;
  resetar: () => void;
  autoGiro: (ativo: boolean) => void;
  acabamento: (a: Acabamento) => void;
  progressoScroll: (p: number) => void;
  destruir: () => void;
};

export async function criarCenaAnel(o: Opcoes): Promise<ControleAnel> {
  const THREE = await import("three");
  const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, o.toque ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = o.tema === "escuro" ? 1.05 : 1.15;
  renderer.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:pan-y";
  renderer.domElement.setAttribute("aria-hidden", "true");
  o.host.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const corFundo = o.tema === "escuro" ? "#11100F" : "#F6F2EB";
  cena.background = new THREE.Color(corFundo);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const ambiente = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  cena.environment = ambiente;
  cena.environmentIntensity = o.tema === "escuro" ? 0.9 : 1.0;

  // fundo com brilho quente (a transmissão da pedra "enxerga" este plano)
  const fundoTex = gradienteRadial(THREE, o.tema);
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(30, 18), new THREE.MeshBasicMaterial({ map: fundoTex, toneMapped: false }));
  fundo.position.set(0, 0.6, -6);
  cena.add(fundo);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  const CAM_BASE = new THREE.Vector3(0, 0.45, 9.6);
  camera.position.copy(CAM_BASE);

  // luz de estúdio lateral
  const chave = new THREE.SpotLight("#fff1dc", 140, 30, 0.5, 0.6, 1.6);
  chave.position.set(5, 5, 6);
  const recorte = new THREE.DirectionalLight("#c5a477", 2.2);
  recorte.position.set(-6, 2, -3);
  const preenchimento = new THREE.DirectionalLight("#ffffff", 0.6);
  preenchimento.position.set(0, -3, 5);
  cena.add(chave, chave.target, recorte, preenchimento);

  const grupo = new THREE.Group();
  cena.add(grupo);

  // ---------- aro (revolução de perfil arredondado) ----------
  const R = 1.15; // raio do aro
  const largura = 0.2; // espessura radial
  const altura = 0.3; // largura da faixa
  const perfil: THREE_NS.Vector2[] = [];
  const raioCanto = 0.07;
  const cantos = [
    [R - largura / 2 + raioCanto, -altura / 2 + raioCanto, Math.PI, 1.5 * Math.PI],
    [R + largura / 2 - raioCanto, -altura / 2 + raioCanto, 1.5 * Math.PI, 2 * Math.PI],
    [R + largura / 2 - raioCanto, altura / 2 - raioCanto, 0, 0.5 * Math.PI],
    [R - largura / 2 + raioCanto, altura / 2 - raioCanto, 0.5 * Math.PI, Math.PI],
  ];
  for (const [cx, cy, a0, a1] of cantos) {
    for (let i = 0; i <= 6; i++) {
      const a = a0 + ((a1 - a0) * i) / 6;
      perfil.push(new THREE.Vector2(cx + Math.cos(a) * raioCanto, cy + Math.sin(a) * raioCanto));
    }
  }
  perfil.push(perfil[0].clone());
  const aroGeo = new THREE.LatheGeometry(perfil, o.toque ? 96 : 160);
  aroGeo.rotateX(Math.PI / 2); // aro em pé, de frente para a câmera
  aroGeo.computeVertexNormals();

  const metal = new THREE.MeshPhysicalMaterial({
    color: CORES_METAL[o.acabamento],
    metalness: 1,
    roughness: 0.17,
    clearcoat: 0.35,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.5,
  });
  const aro = new THREE.Mesh(aroGeo, metal);
  grupo.add(aro);

  // ---------- pedra lapidada ----------
  const raioPedra = 0.5;
  const perfilPedra = [
    new THREE.Vector2(0.0001, -0.62), // culet
    new THREE.Vector2(raioPedra, -0.04), // base do cinturão
    new THREE.Vector2(raioPedra, 0.02), // topo do cinturão
    new THREE.Vector2(raioPedra * 0.6, 0.26), // borda da mesa
    new THREE.Vector2(0.0001, 0.26), // mesa
  ].map((v) => new THREE.Vector2(v.x, v.y));
  const pedraGeo = new THREE.LatheGeometry(perfilPedra, 16).toNonIndexed();
  pedraGeo.computeVertexNormals(); // não indexada + 16 lados = facetas nítidas
  const corPedra = o.pedra === "azul" ? "#3d5fbf" : "#ffffff";
  const gema = new THREE.MeshPhysicalMaterial({
    color: corPedra,
    metalness: 0,
    roughness: 0,
    transmission: 1,
    thickness: 0.9,
    ior: 2.33,
    dispersion: 4,
    attenuationColor: o.pedra === "azul" ? new THREE.Color("#1d3a96") : new THREE.Color("#ffffff"),
    attenuationDistance: o.pedra === "azul" ? 0.6 : 5,
    specularIntensity: 1,
    envMapIntensity: 2.4,
    iridescence: 0.25,
    iridescenceIOR: 1.6,
    flatShading: true,
  });
  const pedra = new THREE.Mesh(pedraGeo, gema);
  const topoAro = R + largura / 2;
  pedra.position.set(0, topoAro + 0.56, 0);
  grupo.add(pedra);

  // cesta e garras
  const cesta = new THREE.Mesh(new THREE.TorusGeometry(raioPedra * 0.62, 0.032, 12, 48), metal);
  cesta.rotation.x = Math.PI / 2;
  cesta.position.set(0, topoAro + 0.14, 0);
  grupo.add(cesta);
  const garraGeo = new THREE.CapsuleGeometry(0.028, 0.5, 4, 10);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const garra = new THREE.Mesh(garraGeo, metal);
    const rx = Math.cos(a) * raioPedra * 0.86;
    const rz = Math.sin(a) * raioPedra * 0.86;
    garra.position.set(rx * 0.86, topoAro + 0.42, rz * 0.86);
    garra.lookAt(rx * 1.25, topoAro + 1.2, rz * 1.25);
    garra.rotateX(Math.PI / 2);
    grupo.add(garra);
  }
  grupo.position.y = -0.25;
  grupo.rotation.set(0.12, -0.5, 0);

  // sombra de contato
  const sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 4.2),
    new THREE.MeshBasicMaterial({ map: sombraTex(THREE, o.tema), transparent: true, depthWrite: false, toneMapped: false }),
  );
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = -0.25 - R - largura / 2 - 0.14;
  cena.add(sombra);

  // ---------- interação ----------
  let alvoY = -0.5;
  let alvoX = 0.12;
  let velY = 0;
  let arrastando = false;
  let ultimoX = 0;
  let ultimoY = 0;
  let girando = !o.reduzido;
  let px = 0;
  let py = 0;
  let escalaScroll = 1;
  let deslocScroll = 0;

  const el = renderer.domElement;
  const baixo = (e: PointerEvent) => {
    arrastando = true;
    ultimoX = e.clientX;
    ultimoY = e.clientY;
    velY = 0;
    el.setPointerCapture(e.pointerId);
    el.style.cursor = "grabbing";
  };
  const mover = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width) * 2 - 1;
    py = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (!arrastando) return;
    const dx = e.clientX - ultimoX;
    const dy = e.clientY - ultimoY;
    ultimoX = e.clientX;
    ultimoY = e.clientY;
    alvoY += dx * 0.011;
    alvoX = Math.max(-0.6, Math.min(0.8, alvoX + dy * 0.007));
    velY = dx * 0.011;
  };
  const cima = (e: PointerEvent) => {
    arrastando = false;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    el.style.cursor = "grab";
  };
  const sair = () => {
    px = 0;
    py = 0;
  };
  el.style.cursor = "grab";
  el.addEventListener("pointerdown", baixo);
  el.addEventListener("pointermove", mover);
  el.addEventListener("pointerup", cima);
  el.addEventListener("pointercancel", cima);
  el.addEventListener("pointerleave", sair);

  const redimensionar = () => {
    const { width, height } = o.host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = camera.aspect < 0.8 ? 12.5 : CAM_BASE.z;
    camera.updateProjectionMatrix();
    desenhar();
  };
  const ro = new ResizeObserver(redimensionar);
  ro.observe(o.host);

  let visivel = true;
  const io = new IntersectionObserver(([e]) => (visivel = e.isIntersecting));
  io.observe(o.host);

  const desenhar = () => renderer.render(cena, camera);
  let raf = 0;
  let primeiro = true;
  let ultimo = performance.now();
  const quadro = (agora: number) => {
    raf = requestAnimationFrame(quadro);
    const dt = Math.min(0.05, (agora - ultimo) / 1000);
    ultimo = agora;
    if (!visivel || document.hidden) return;
    if (!arrastando) {
      if (girando) alvoY += dt * 0.35;
      alvoY += velY;
      velY *= 0.92; // inércia depois de soltar
    }
    const tilt = arrastando || o.reduzido ? 0 : py * 0.12;
    grupo.rotation.y += (alvoY - grupo.rotation.y) * 0.08;
    grupo.rotation.x += (alvoX + tilt - grupo.rotation.x) * 0.06;
    // câmera e luz respondem levemente ao cursor
    const cx = o.reduzido ? 0 : px * 0.35;
    const cy = o.reduzido ? 0 : -py * 0.2;
    camera.position.x += (CAM_BASE.x + cx - camera.position.x) * 0.05;
    camera.position.y += (CAM_BASE.y + cy - camera.position.y) * 0.05;
    camera.lookAt(0, 0.15, 0);
    chave.position.x += (5 + px * 4 - chave.position.x) * 0.06;
    chave.position.y += (5 - py * 3 - chave.position.y) * 0.06;
    grupo.scale.setScalar(escalaScroll);
    grupo.position.y = -0.25 + deslocScroll;
    desenhar();
    if (primeiro) {
      primeiro = false;
      o.aoPronto?.();
    }
  };
  redimensionar();
  raf = requestAnimationFrame(quadro);

  return {
    girar: (graus) => {
      alvoY += (graus * Math.PI) / 180;
    },
    resetar: () => {
      alvoY = -0.5 + Math.round((grupo.rotation.y + 0.5) / (Math.PI * 2)) * Math.PI * 2;
      alvoX = 0.12;
      velY = 0;
    },
    autoGiro: (ativo) => {
      girando = ativo;
    },
    acabamento: (a) => {
      metal.color.set(CORES_METAL[a]);
    },
    progressoScroll: (p) => {
      escalaScroll = 1 - p * 0.35;
      deslocScroll = p * 1.4;
      alvoY += p * 0.02;
    },
    destruir: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", baixo);
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerup", cima);
      el.removeEventListener("pointercancel", cima);
      el.removeEventListener("pointerleave", sair);
      cena.traverse((obj) => {
        const m = obj as THREE_NS.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE_NS.Material | THREE_NS.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      fundoTex.dispose();
      ambiente.dispose();
      pmrem.dispose();
      renderer.dispose();
      el.remove();
    },
  };
}

function gradienteRadial(THREE: typeof THREE_NS, tema: "escuro" | "claro") {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(256, 230, 10, 256, 256, 320);
  if (tema === "escuro") {
    grad.addColorStop(0, "#4a3a28");
    grad.addColorStop(0.35, "#241c15");
    grad.addColorStop(1, "#11100F");
  } else {
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.45, "#efe7da");
    grad.addColorStop(1, "#e2d8c8");
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function sombraTex(THREE: typeof THREE_NS, tema: "escuro" | "claro") {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(128, 128, 4, 128, 128, 120);
  const base = tema === "escuro" ? "0,0,0" : "60,45,30";
  grad.addColorStop(0, `rgba(${base},${tema === "escuro" ? 0.75 : 0.32})`);
  grad.addColorStop(0.5, `rgba(${base},${tema === "escuro" ? 0.25 : 0.1})`);
  grad.addColorStop(1, `rgba(${base},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
