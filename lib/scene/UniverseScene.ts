import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { NEON_2027_WIDTH, NEON_CORE_COLOR, buildNeon2027, type Neon2027 } from "./neon2027";

export type SceneMode = "ambient" | "showcase" | "celebration" | "finale";

const MAX_FIREWORK_PARTICLES = 4200;
const MAX_FLASHES = 10;
const MAX_SHOOTING_STARS = 3;

const STAR_COUNT = 2200;

const HEART_PALETTE = ["#ff5c8a", "#ff8fb2", "#ffc2d8", "#ffd27a", "#ffe9c2", "#c9a8ff"];
const BURST_PALETTE = ["#ffd27a", "#ffe9c2", "#fff4e2", "#ffb7cf", "#ffc98a"];

function softDotTexture(): THREE.Texture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.28, "rgba(255,255,255,0.72)");
    gradient.addColorStop(0.62, "rgba(255,255,255,0.16)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export class UniverseScene {
  private readonly container: HTMLElement;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly composer: EffectComposer;
  private readonly bloomPass: UnrealBloomPass;
  private lastFrameAt = 0;

  private readonly dotTexture: THREE.Texture;
  private readonly skyMaterial: THREE.ShaderMaterial;
  private readonly starMaterial: THREE.ShaderMaterial;

  private readonly neon: Neon2027;
  private neonBaseScale = 1;
  private neonAlpha = 0;

  private readonly fireworkGeometry: THREE.BufferGeometry;
  private readonly fireworkMaterial: THREE.ShaderMaterial;
  private readonly fireworkPoints: THREE.Points;

  private readonly positions = new Float32Array(MAX_FIREWORK_PARTICLES * 3);
  private readonly velocities = new Float32Array(MAX_FIREWORK_PARTICLES * 3);
  private readonly colors = new Float32Array(MAX_FIREWORK_PARTICLES * 3);
  private readonly sizes = new Float32Array(MAX_FIREWORK_PARTICLES);
  private readonly alphas = new Float32Array(MAX_FIREWORK_PARTICLES);
  private readonly lives = new Float32Array(MAX_FIREWORK_PARTICLES);
  private readonly maxLives = new Float32Array(MAX_FIREWORK_PARTICLES);
  private fireworkCursor = 0;

  private readonly flashes: { sprite: THREE.Sprite; life: number; maxLife: number; scale: number }[] = [];
  private flashCursor = 0;

  private readonly shootingStars: {
    line: THREE.Line;
    head: THREE.Sprite;
    direction: THREE.Vector3;
    position: THREE.Vector3;
    life: number;
    maxLife: number;
    length: number;
    speed: number;
  }[] = [];
  private shootingStarCursor = 0;

  private mode: SceneMode = "ambient";
  private reducedMotion: boolean;
  private running = false;
  private elapsed = 0;

  private nextFireworkIn = 1.6;
  private nextShootingStarIn = 2.2;

  private readonly pointer = { x: 0, y: 0 };
  private readonly pointerTarget = { x: 0, y: 0 };

  private readonly volley: { at: number; kind: "heart" | "burst" }[] = [];
  private volleyEndsAt = 0;

  private readonly disposables: { dispose: () => void }[] = [];
  private readonly resizeObserver: ResizeObserver;

  private cameraZ = 14;

  constructor(container: HTMLElement, options: { reducedMotion?: boolean } = {}) {
    this.container = container;
    this.reducedMotion = options.reducedMotion ?? false;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.domElement.style.position = "absolute";
    this.renderer.domElement.style.inset = "0";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.setAttribute("aria-hidden", "true");
    container.appendChild(this.renderer.domElement);
    this.disposables.push({ dispose: () => this.renderer.dispose() });

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
    this.camera.position.set(0, 0, this.cameraZ);
    this.camera.lookAt(0, 0.4, 0);

    this.dotTexture = softDotTexture();
    this.disposables.push({ dispose: () => this.dotTexture.dispose() });

    // --- sky dome -------------------------------------------------------
    this.skyMaterial = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { uTime: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec3 vPosition;
        void main() {
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vPosition;
        void main() {
          vec3 dir = normalize(vPosition);
          float h = dir.y;
          vec3 top = vec3(0.008, 0.007, 0.032);
          vec3 mid = vec3(0.030, 0.016, 0.085);
          vec3 low = vec3(0.075, 0.024, 0.105);
          vec3 col = mix(low, mid, smoothstep(-0.45, 0.12, h));
          col = mix(col, top, smoothstep(0.08, 0.85, h));
          float band = exp(-pow((h + 0.02) * 3.0, 2.0));
          col += vec3(0.115, 0.028, 0.075) * band;
          float shimmer = 0.5 + 0.5 * sin(uTime * 0.35 + dir.x * 6.0);
          col += vec3(0.030, 0.008, 0.028) * band * shimmer;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 24), this.skyMaterial);
    this.scene.add(sky);
    this.disposables.push({ dispose: () => sky.geometry.dispose() });
    this.disposables.push({ dispose: () => this.skyMaterial.dispose() });

    // --- stars ----------------------------------------------------------
    const starPositions = new Float32Array(STAR_COUNT * 3);
    const starColors = new Float32Array(STAR_COUNT * 3);
    const starSizes = new Float32Array(STAR_COUNT);
    const starPhases = new Float32Array(STAR_COUNT);
    const tintOptions = [
      new THREE.Color("#ffffff"),
      new THREE.Color("#ffe9c9"),
      new THREE.Color("#d9c8ff"),
      new THREE.Color("#ffcfe2"),
    ];
    for (let i = 0; i < STAR_COUNT; i += 1) {
      const radius = randomBetween(28, 74);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(randomBetween(-0.25, 1));
      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = radius * Math.cos(phi);
      starPositions[i * 3 + 2] = -Math.abs(radius * Math.sin(phi) * Math.sin(theta)) - 4;
      const tint = tintOptions[Math.floor(Math.random() * tintOptions.length)];
      starColors[i * 3] = tint.r;
      starColors[i * 3 + 1] = tint.g;
      starColors[i * 3 + 2] = tint.b;
      starSizes[i] = randomBetween(0.55, 2.4);
      starPhases[i] = Math.random() * Math.PI * 2;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    starGeometry.setAttribute("aColor", new THREE.BufferAttribute(starColors, 3));
    starGeometry.setAttribute("aSize", new THREE.BufferAttribute(starSizes, 1));
    starGeometry.setAttribute("aPhase", new THREE.BufferAttribute(starPhases, 1));
    this.starMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: this.renderer.getPixelRatio() },
        uMap: { value: this.dotTexture },
      },
      vertexShader: /* glsl */ `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          vColor = aColor;
          vTwinkle = 0.55 + 0.45 * sin(uTime * (0.5 + aPhase * 0.35) + aPhase);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = aSize * uPixelRatio * (150.0 / max(6.0, -mvPosition.z)) * (0.75 + 0.45 * vTwinkle);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          vec4 tex = texture2D(uMap, gl_PointCoord);
          gl_FragColor = vec4(vColor * (0.75 + vTwinkle), tex.a * vTwinkle);
        }
      `,
    });
    const stars = new THREE.Points(starGeometry, this.starMaterial);
    this.scene.add(stars);
    this.disposables.push({ dispose: () => starGeometry.dispose() });
    this.disposables.push({ dispose: () => this.starMaterial.dispose() });

    // --- neon 2027 ------------------------------------------------------
    this.neon = buildNeon2027();
    this.neon.coreMaterial.transparent = true;
    this.neon.haloMaterial.transparent = true;
    this.neon.group.position.set(0, 1.9, -3);
    this.neon.group.visible = false;
    this.scene.add(this.neon.group);
    this.disposables.push(this.neon);

    // --- firework particle pool -----------------------------------------
    for (let i = 0; i < MAX_FIREWORK_PARTICLES; i += 1) {
      this.positions[i * 3 + 1] = -9999;
      this.lives[i] = 0;
    }
    this.fireworkGeometry = new THREE.BufferGeometry();
    this.fireworkGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(this.positions, 3),
    );
    this.fireworkGeometry.setAttribute("aColor", new THREE.BufferAttribute(this.colors, 3));
    this.fireworkGeometry.setAttribute("aSize", new THREE.BufferAttribute(this.sizes, 1));
    this.fireworkGeometry.setAttribute("aAlpha", new THREE.BufferAttribute(this.alphas, 1));

    this.fireworkMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: { value: this.renderer.getPixelRatio() },
        uMap: { value: this.dotTexture },
      },
      vertexShader: /* glsl */ `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aAlpha;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = aColor;
          vAlpha = aAlpha;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = aSize * uPixelRatio * (120.0 / max(2.0, -mvPosition.z));
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vec4 tex = texture2D(uMap, gl_PointCoord);
          gl_FragColor = vec4(vColor * 1.7, tex.a * vAlpha);
        }
      `,
    });
    this.fireworkPoints = new THREE.Points(this.fireworkGeometry, this.fireworkMaterial);
    this.fireworkPoints.frustumCulled = false;
    this.scene.add(this.fireworkPoints);
    this.disposables.push({ dispose: () => this.fireworkGeometry.dispose() });
    this.disposables.push({ dispose: () => this.fireworkMaterial.dispose() });

    // --- flashes --------------------------------------------------------
    for (let i = 0; i < MAX_FLASHES; i += 1) {
      const material = new THREE.SpriteMaterial({
        map: this.dotTexture,
        color: new THREE.Color("#ffd7b0"),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      });
      const sprite = new THREE.Sprite(material);
      sprite.visible = false;
      sprite.position.set(0, 0, 0);
      this.scene.add(sprite);
      this.flashes.push({ sprite, life: 0, maxLife: 0.5, scale: 2 });
      this.disposables.push({ dispose: () => material.dispose() });
    }

    // --- shooting stars -------------------------------------------------
    for (let i = 0; i < MAX_SHOOTING_STARS; i += 1) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
      const material = new THREE.LineBasicMaterial({
        color: new THREE.Color("#ffe8c4"),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const line = new THREE.Line(geometry, material);
      line.visible = false;
      line.frustumCulled = false;
      this.scene.add(line);

      const headMaterial = new THREE.SpriteMaterial({
        map: this.dotTexture,
        color: new THREE.Color("#fff3e0"),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const head = new THREE.Sprite(headMaterial);
      head.visible = false;
      head.scale.setScalar(1.1);
      this.scene.add(head);

      this.shootingStars.push({
        line,
        head,
        direction: new THREE.Vector3(1, -0.5, 0),
        position: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        length: 5,
        speed: 26,
      });
      this.disposables.push({ dispose: () => geometry.dispose() });
      this.disposables.push({ dispose: () => material.dispose() });
      this.disposables.push({ dispose: () => headMaterial.dispose() });
    }

    // --- post processing ------------------------------------------------
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.85, 0.55, 0.5);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    // --- layout + listeners ---------------------------------------------
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);
    this.handleResize();

    window.addEventListener("pointermove", this.handlePointerMove, { passive: true });
    window.addEventListener("resize", this.handleResize);

    this.setMode("ambient");

    if (this.reducedMotion) {
      this.renderFrame();
    } else {
      this.start();
    }
  }

  // ---------------------------------------------------------------- public

  setMode(mode: SceneMode): void {
    this.mode = mode;
    this.nextFireworkIn = Math.min(this.nextFireworkIn, this.fireworkInterval() * 0.5);
    this.bloomPass.strength =
      mode === "celebration" ? 1.15 : mode === "finale" ? 1.0 : mode === "showcase" ? 0.62 : 0.8;
    if (this.reducedMotion) this.renderFrame();
  }

  celebrate(): void {
    const now = this.elapsed;
    this.volleyEndsAt = now + 9;
    const spots: { kind: "heart" | "burst"; delay: number }[] = [
      { kind: "burst", delay: 0 },
      { kind: "heart", delay: 0.22 },
      { kind: "burst", delay: 0.5 },
      { kind: "heart", delay: 0.85 },
      { kind: "heart", delay: 1.2 },
      { kind: "burst", delay: 1.55 },
    ];
    for (const spot of spots) {
      this.volley.push({ at: now + spot.delay, kind: spot.kind });
    }
    this.spawnShootingStar();
    if (!this.reducedMotion) this.start();
    if (this.reducedMotion) this.renderFrame();
  }

  setReducedMotion(reduced: boolean): void {
    if (this.reducedMotion === reduced) return;
    this.reducedMotion = reduced;
    if (reduced) {
      this.stop();
      this.renderFrame();
    } else {
      this.start();
    }
  }

  dispose(): void {
    this.stop();
    this.resizeObserver.disconnect();
    window.removeEventListener("pointermove", this.handlePointerMove);
    window.removeEventListener("resize", this.handleResize);
    for (const disposable of this.disposables) disposable.dispose();
    this.renderer.domElement.remove();
  }

  // --------------------------------------------------------------- private

  private start(): void {
    if (this.running) return;
    this.running = true;
    this.lastFrameAt = performance.now();
    this.renderer.setAnimationLoop(this.tick);
  }

  private stop(): void {
    this.running = false;
    this.renderer.setAnimationLoop(null);
  }

  private tick = (time?: number): void => {
    const now = typeof time === "number" ? time : performance.now();
    const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameAt) / 1000));
    this.lastFrameAt = now;
    this.elapsed += dt;

    this.updateCamera(dt);
    this.updateNeon(dt);
    this.updateScheduler(dt);
    this.updateFireworks(dt);
    this.updateFlashes(dt);
    this.updateShootingStars(dt);

    this.starMaterial.uniforms.uTime.value = this.elapsed;
    this.skyMaterial.uniforms.uTime.value = this.elapsed;

    this.composer.render();
  };

  private renderFrame(): void {
    this.updateCamera(0.016);
    this.updateNeon(0.016);
    this.updateFireworks(0.016);
    this.starMaterial.uniforms.uTime.value = this.elapsed;
    this.skyMaterial.uniforms.uTime.value = this.elapsed;
    this.composer.render();
  }

  private handleResize = (): void => {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.composer.setSize(width, height);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.starMaterial.uniforms.uPixelRatio.value = this.renderer.getPixelRatio();
    this.fireworkMaterial.uniforms.uPixelRatio.value = this.renderer.getPixelRatio();

    const distance = this.camera.position.z - this.neon.group.position.z;
    const visibleHeight =
      2 * Math.tan((this.camera.fov * Math.PI) / 360) * Math.abs(distance);
    const visibleWidth = visibleHeight * this.camera.aspect;

    const byWidth = (visibleWidth * 0.64) / NEON_2027_WIDTH;
    const byHeight = (visibleHeight * 0.3) / 1.1;
    this.neonBaseScale = Math.max(0.6, Math.min(byWidth, byHeight));

    if (this.reducedMotion) this.renderFrame();
  };

  private handlePointerMove = (event: PointerEvent): void => {
    const width = window.innerWidth || 1;
    const height = window.innerHeight || 1;
    this.pointerTarget.x = (event.clientX / width) * 2 - 1;
    this.pointerTarget.y = -((event.clientY / height) * 2 - 1);
  };

  private updateCamera(dt: number): void {
    const ease = Math.min(1, dt * 2.4);
    this.pointer.x += (this.pointerTarget.x - this.pointer.x) * ease;
    this.pointer.y += (this.pointerTarget.y - this.pointer.y) * ease;

    const parallax = this.reducedMotion ? 0 : 1;
    const driftX = Math.sin(this.elapsed * 0.11) * 0.45;
    const driftY = Math.cos(this.elapsed * 0.08) * 0.3;

    const targetZ =
      this.mode === "finale"
        ? 15.6
        : this.mode === "celebration"
          ? 14.6
          : this.mode === "showcase"
            ? 13.6
            : 14;

    this.cameraZ += (targetZ - this.cameraZ) * Math.min(1, dt * 1.2);

    this.camera.position.x = (this.pointer.x * 1.5 + driftX) * parallax;
    this.camera.position.y = (this.pointer.y * 0.85 + driftY) * parallax;
    this.camera.position.z = this.cameraZ;
    this.camera.lookAt(0, this.mode === "finale" ? 1.0 : 0.4, 0);
  }

  private updateNeon(dt: number): void {
    const target =
      this.mode === "showcase"
        ? 1
        : this.mode === "celebration"
          ? 0.28
          : this.mode === "finale"
            ? 0.08
            : 0;

    this.neonAlpha += (target - this.neonAlpha) * Math.min(1, dt * 2.2);

    const visible = this.neonAlpha > 0.02;
    this.neon.group.visible = visible;
    if (!visible) return;

    // In showcase the numbers glow behind copy, so they run soft enough for the
    // text in front to stay readable; other modes keep full tube brightness.
    const brightness = this.mode === "showcase" ? 0.5 : 1;

    this.neon.coreMaterial.opacity = this.neonAlpha;
    this.neon.coreMaterial.color.copy(NEON_CORE_COLOR).multiplyScalar(brightness);
    this.neon.haloMaterial.opacity = 0.22 * this.neonAlpha * brightness;

    const scaleFactor = this.neonBaseScale * (0.55 + 0.45 * this.neonAlpha);
    this.neon.group.scale.setScalar(scaleFactor);

    const targetY = this.mode === "celebration" ? 2.9 : 1.9;
    this.neon.group.position.y += (targetY - this.neon.group.position.y) * Math.min(1, dt * 1.5);

    const sway = this.reducedMotion ? 0 : Math.sin(this.elapsed * 0.4) * 0.16;
    this.neon.group.rotation.y = sway + this.pointer.x * 0.12;
    this.neon.group.rotation.x = this.pointer.y * -0.06;

    if (!this.reducedMotion) {
      this.neon.group.position.y += Math.sin(this.elapsed * 0.65) * 0.0012;
    }
  }

  private fireworkInterval(): number {
    switch (this.mode) {
      case "celebration":
        return 1.1;
      case "finale":
        return 2.1;
      case "showcase":
        return 3.2;
      default:
        return 6.5;
    }
  }

  private shootingStarInterval(): number {
    switch (this.mode) {
      case "celebration":
        return 1.8;
      case "finale":
        return 2.6;
      case "showcase":
        return 3.6;
      default:
        return 5.5;
    }
  }

  private updateScheduler(dt: number): void {
    if (this.reducedMotion) return;

    while (this.volley.length > 0 && this.volley[0].at <= this.elapsed) {
      const item = this.volley.shift();
      if (!item) break;
      this.spawnFirework(item.kind);
    }

    const inVolley = this.elapsed < this.volleyEndsAt;

    this.nextFireworkIn -= dt;
    if (this.nextFireworkIn <= 0) {
      this.spawnFirework(Math.random() < 0.78 ? "heart" : "burst");
      const base = this.fireworkInterval();
      this.nextFireworkIn = inVolley ? base * 0.55 : base * randomBetween(0.75, 1.3);
    }

    this.nextShootingStarIn -= dt;
    if (this.nextShootingStarIn <= 0) {
      this.spawnShootingStar();
      this.nextShootingStarIn = this.shootingStarInterval() * randomBetween(0.6, 1.4);
    }
  }

  private spawnFirework(kind: "heart" | "burst"): void {
    const center = new THREE.Vector3(
      randomBetween(-6.4, 6.4),
      randomBetween(this.mode === "finale" ? 1.6 : 0.6, 5.4),
      randomBetween(-7, 1.5),
    );

    const palette =
      kind === "heart"
        ? HEART_PALETTE.map((hex) => new THREE.Color(hex))
        : BURST_PALETTE.map((hex) => new THREE.Color(hex));

    if (kind === "heart") {
      this.spawnHeart(center, randomBetween(1.05, 1.65), 190, palette);
      this.spawnFlash(center, randomBetween(2.2, 3.2), new THREE.Color("#ff9dbb"));
    } else {
      this.spawnBurst(center, randomBetween(0.9, 1.5), 150, palette);
      this.spawnFlash(center, randomBetween(1.9, 2.8), new THREE.Color("#ffd9a1"));
    }
  }

  private allocateParticles(count: number): number {
    const start = this.fireworkCursor;
    this.fireworkCursor = (this.fireworkCursor + count) % MAX_FIREWORK_PARTICLES;
    return start;
  }

  private writeParticle(
    index: number,
    px: number,
    py: number,
    pz: number,
    vx: number,
    vy: number,
    vz: number,
    color: THREE.Color,
    size: number,
    life: number,
  ): void {
    this.positions[index * 3] = px;
    this.positions[index * 3 + 1] = py;
    this.positions[index * 3 + 2] = pz;
    this.velocities[index * 3] = vx;
    this.velocities[index * 3 + 1] = vy;
    this.velocities[index * 3 + 2] = vz;
    this.colors[index * 3] = color.r;
    this.colors[index * 3 + 1] = color.g;
    this.colors[index * 3 + 2] = color.b;
    this.sizes[index] = size;
    this.lives[index] = life;
    this.maxLives[index] = life;
    this.alphas[index] = 0;
  }

  private spawnHeart(
    center: THREE.Vector3,
    radius: number,
    count: number,
    palette: THREE.Color[],
  ): void {
    const start = this.allocateParticles(count);
    const baseColor = palette[Math.floor(Math.random() * palette.length)] ?? palette[0];
    const white = new THREE.Color("#fff6ee");
    const color = new THREE.Color();

    for (let k = 0; k < count; k += 1) {
      const index = (start + k) % MAX_FIREWORK_PARTICLES;
      const angle = (k / count) * Math.PI * 2;
      const hx = 16 * Math.sin(angle) ** 3;
      const hy =
        13 * Math.cos(angle) -
        5 * Math.cos(2 * angle) -
        2 * Math.cos(3 * angle) -
        Math.cos(4 * angle);

      const nx = hx / 16;
      const ny = (hy + 3.2) / 16;

      const isInner = k % 5 === 0;
      const jitter = randomBetween(0.93, 1.07);
      const speed = radius * 3.1 * jitter * (isInner ? 0.5 : 1);

      color.copy(baseColor).lerp(white, randomBetween(0.05, 0.4));

      this.writeParticle(
        index,
        center.x + randomBetween(-0.1, 0.1),
        center.y + randomBetween(-0.1, 0.1),
        center.z + randomBetween(-0.15, 0.15),
        nx * speed + randomBetween(-0.12, 0.12),
        ny * speed + randomBetween(-0.12, 0.12),
        randomBetween(-0.4, 0.4),
        color,
        randomBetween(0.55, 1.05),
        randomBetween(1.25, 1.95),
      );
    }
  }

  private spawnBurst(
    center: THREE.Vector3,
    radius: number,
    count: number,
    palette: THREE.Color[],
  ): void {
    const start = this.allocateParticles(count);
    const baseColor = palette[Math.floor(Math.random() * palette.length)] ?? palette[0];
    const white = new THREE.Color("#fff8ec");
    const color = new THREE.Color();

    for (let k = 0; k < count; k += 1) {
      const index = (start + k) % MAX_FIREWORK_PARTICLES;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(randomBetween(-1, 1));
      const dx = Math.sin(phi) * Math.cos(theta);
      const dy = Math.cos(phi);
      const dz = Math.sin(phi) * Math.sin(theta) * 0.5;

      const speed = radius * 3.0 * randomBetween(0.55, 1.05);
      color.copy(baseColor).lerp(white, randomBetween(0.1, 0.55));

      this.writeParticle(
        index,
        center.x,
        center.y,
        center.z,
        dx * speed,
        dy * speed,
        dz * speed,
        color,
        randomBetween(0.45, 0.95),
        randomBetween(1.0, 1.7),
      );
    }
  }

  private spawnFlash(center: THREE.Vector3, scale: number, color: THREE.Color): void {
    const flash = this.flashes[this.flashCursor];
    this.flashCursor = (this.flashCursor + 1) % this.flashes.length;
    if (!flash) return;

    const material = flash.sprite.material as THREE.SpriteMaterial;
    material.color.copy(color);
    material.opacity = 0.85;
    flash.sprite.position.copy(center);
    flash.sprite.scale.setScalar(0.4);
    flash.sprite.visible = true;
    flash.life = 0.55;
    flash.maxLife = 0.55;
    flash.scale = scale;
  }

  private spawnShootingStar(): void {
    const star = this.shootingStars[this.shootingStarCursor];
    this.shootingStarCursor = (this.shootingStarCursor + 1) % this.shootingStars.length;
    if (!star) return;

    const fromLeft = Math.random() < 0.5;
    const startX = fromLeft ? randomBetween(-16, -6) : randomBetween(6, 16);
    const startY = randomBetween(4.5, 9.5);
    const startZ = randomBetween(-16, -4);

    star.position.set(startX, startY, startZ);
    const slope = randomBetween(0.35, 0.7);
    star.direction.set(fromLeft ? 1 : -1, -slope, 0).normalize();
    star.length = randomBetween(3.6, 6.2);
    star.speed = randomBetween(22, 32);
    star.maxLife = randomBetween(1.0, 1.6);
    star.life = star.maxLife;
    star.line.visible = true;
    star.head.visible = true;
  }

  private updateFireworks(dt: number): void {
    const dragFactor = Math.exp(-2.0 * dt);
    const gravity = 1.25 * dt;
    let dirty = false;

    for (let i = 0; i < MAX_FIREWORK_PARTICLES; i += 1) {
      const life = this.lives[i];
      if (life <= 0) continue;

      const nextLife = life - dt;
      this.lives[i] = nextLife;
      dirty = true;

      if (nextLife <= 0) {
        this.alphas[i] = 0;
        this.positions[i * 3 + 1] = -9999;
        continue;
      }

      const offset = i * 3;
      this.velocities[offset] *= dragFactor;
      this.velocities[offset + 1] = this.velocities[offset + 1] * dragFactor - gravity;
      this.velocities[offset + 2] *= dragFactor;

      this.positions[offset] += this.velocities[offset] * dt;
      this.positions[offset + 1] += this.velocities[offset + 1] * dt;
      this.positions[offset + 2] += this.velocities[offset + 2] * dt;

      const remaining = nextLife / this.maxLives[i];
      const age = 1 - remaining;
      const pop = age < 0.08 ? age / 0.08 : 1;
      const flicker = 0.82 + 0.18 * Math.sin(nextLife * 42 + i);
      this.alphas[i] = pop * remaining ** 0.85 * flicker;
    }

    if (dirty) {
      this.fireworkGeometry.getAttribute("position").needsUpdate = true;
      this.fireworkGeometry.getAttribute("aColor").needsUpdate = true;
      this.fireworkGeometry.getAttribute("aSize").needsUpdate = true;
      this.fireworkGeometry.getAttribute("aAlpha").needsUpdate = true;
    }
  }

  private updateFlashes(dt: number): void {
    for (const flash of this.flashes) {
      if (flash.life <= 0) continue;
      flash.life -= dt;
      const material = flash.sprite.material as THREE.SpriteMaterial;
      if (flash.life <= 0) {
        material.opacity = 0;
        flash.sprite.visible = false;
        continue;
      }
      const progress = 1 - flash.life / flash.maxLife;
      const eased = 1 - (1 - progress) ** 2;
      flash.sprite.scale.setScalar(0.4 + flash.scale * eased);
      material.opacity = 0.85 * (1 - progress) ** 1.6;
    }
  }

  private updateShootingStars(dt: number): void {
    for (const star of this.shootingStars) {
      if (star.life <= 0) continue;

      star.life -= dt;
      const material = star.line.material as THREE.LineBasicMaterial;
      const headMaterial = star.head.material as THREE.SpriteMaterial;

      if (star.life <= 0) {
        material.opacity = 0;
        headMaterial.opacity = 0;
        star.line.visible = false;
        star.head.visible = false;
        continue;
      }

      star.position.addScaledVector(star.direction, star.speed * dt);

      const progress = 1 - star.life / star.maxLife;
      const fade = Math.sin(Math.PI * Math.min(1, Math.max(0, progress)));
      const tail = star.position
        .clone()
        .addScaledVector(star.direction, -star.length * Math.min(1, progress * 1.6));

      const positionAttribute = star.line.geometry.getAttribute("position");
      positionAttribute.setXYZ(0, star.position.x, star.position.y, star.position.z);
      positionAttribute.setXYZ(1, tail.x, tail.y, tail.z);
      positionAttribute.needsUpdate = true;

      material.opacity = 0.85 * fade;
      headMaterial.opacity = fade;
      star.head.position.copy(star.position);
      star.head.scale.setScalar(0.7 + 0.7 * fade);
    }
  }
}
