import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Pause, Play, RotateCcw } from 'lucide-react';

interface Arena3DProps {
  onFallback?: () => void;
}

interface ArenaStats {
  score: number;
  shots: number;
  hits: number;
  combo: number;
  bestCombo: number;
}

interface TargetRuntime {
  group: THREE.Group;
  spin: THREE.Group;
  baseX: number;
  baseY: number;
  ampX: number;
  ampY: number;
  speed: number;
  phase: number;
  spawnAt: number;
  colorIndex: number;
}

const INITIAL_STATS: ArenaStats = { score: 0, shots: 0, hits: 0, combo: 0, bestCombo: 0 };
const TARGET_COLORS = [0xff3bd4, 0x2ee6ff, 0xffb020, 0xa6ff3b, 0x8a6bff];
const TARGET_COUNT = 5;
const HIT_RADIUS = 1.36;

function makeRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function Arena3D({ onFallback }: Arena3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(false);
  const resetImplRef = useRef<(() => void) | null>(null);
  const onFallbackRef = useRef(onFallback);
  const [stats, setStats] = useState<ArenaStats>(INITIAL_STATS);
  const [paused, setPaused] = useState(false);
  const [hitPulse, setHitPulse] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    onFallbackRef.current = onFallback;
  }, [onFallback]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch (error) {
      console.warn('WebGL ist nicht verfügbar:', error);
      if (onFallbackRef.current) onFallbackRef.current();
      else setFailed(true);
      return;
    }

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x040611, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.className = 'arena-canvas';
    renderer.domElement.setAttribute('aria-label', 'Interaktive 3D-Ziel-Arena');
    renderer.domElement.setAttribute('role', 'img');
    host.replaceChildren(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#040611');
    scene.fog = new THREE.FogExp2(0x050817, 0.0155);

    const camera = new THREE.PerspectiveCamera(66, 16 / 10, 0.1, 200);
    camera.rotation.order = 'YXZ';
    camera.position.set(0, 2.2, 9);

    // ---------- Lighting ----------
    scene.add(new THREE.HemisphereLight(0x9bc8ff, 0x14091c, 1.2));
    const keyLight = new THREE.DirectionalLight(0xc4e8ff, 1.3);
    keyLight.position.set(5, 12, 9);
    scene.add(keyLight);

    // ---------- Floor & grid ----------
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 280),
      new THREE.MeshStandardMaterial({ color: 0x050813, roughness: 0.5, metalness: 0.7 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -2.4, -70);
    scene.add(floor);

    const grid = new THREE.GridHelper(220, 88, 0x2ee6ff, 0x17406e);
    grid.position.set(0, -2.34, -68);
    const gridMaterial = grid.material as THREE.Material;
    gridMaterial.transparent = true;
    gridMaterial.opacity = 0.46;
    gridMaterial.depthWrite = false;
    scene.add(grid);

    // ---------- Neon gates ----------
    const gateConfigs = [
      { z: -7, radius: 8.8, color: 0x2ee6ff },
      { z: -21, radius: 7.6, color: 0xff3bd4 },
      { z: -36, radius: 9.2, color: 0x8a6bff },
      { z: -53, radius: 11.2, color: 0x2ee6ff },
      { z: -72, radius: 13.8, color: 0xff3bd4 },
    ];
    gateConfigs.forEach((gate, index) => {
      const material = new THREE.MeshStandardMaterial({
        color: gate.color,
        emissive: gate.color,
        emissiveIntensity: 3.2,
        roughness: 0.24,
        metalness: 0.35,
      });
      const torus = new THREE.Mesh(new THREE.TorusGeometry(gate.radius, 0.1, 10, 96), material);
      torus.position.set(0, 2.4, gate.z);
      scene.add(torus);

      const haloMaterial = new THREE.MeshBasicMaterial({
        color: gate.color,
        transparent: true,
        opacity: 0.36,
      });
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(gate.radius + 0.5, 0.028, 8, 96),
        haloMaterial,
      );
      halo.position.set(0, 2.4, gate.z);
      scene.add(halo);

      if (index < 4) {
        const light = new THREE.PointLight(gate.color, 90, 26, 2);
        light.position.set(0, 2.6, gate.z + 1.8);
        scene.add(light);
      }
    });

    // ---------- Side pylons ----------
    const pillarGeometry = new THREE.BoxGeometry(1.1, 11, 1.1);
    const pillarMaterial = new THREE.MeshStandardMaterial({
      color: 0x091024,
      roughness: 0.38,
      metalness: 0.75,
    });
    const stripGeometry = new THREE.BoxGeometry(0.2, 6.6, 0.34);
    const stripMaterials = [0x2ee6ff, 0xff3bd4].map(
      (color) =>
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 2.6,
          roughness: 0.3,
          metalness: 0.3,
        }),
    );
    const rowDepths = [-4, -15, -27, -43, -61];
    rowDepths.forEach((z, rowIndex) => {
      for (const side of [-1, 1]) {
        const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
        pillar.position.set(side * 12.9, 3.1, z);
        scene.add(pillar);

        const strip = new THREE.Mesh(stripGeometry, stripMaterials[(rowIndex + (side > 0 ? 1 : 0)) % 2]);
        strip.position.set(side * 12.22, 3.2, z);
        scene.add(strip);
      }
    });

    // Runway guide strips
    const runwayMaterial = new THREE.MeshStandardMaterial({
      color: 0x0c3344,
      emissive: 0x2ee6ff,
      emissiveIntensity: 1.25,
      roughness: 0.5,
      metalness: 0.4,
    });
    for (const x of [-2.3, 2.3]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.02, 58), runwayMaterial);
      strip.position.set(x, -2.33, -32);
      scene.add(strip);
    }

    // ---------- Floating particles ----------
    const particleRandom = makeRandom(90210);
    const particleCount = 560;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      particlePositions[i * 3] = (particleRandom() * 2 - 1) * 30;
      particlePositions[i * 3 + 1] = particleRandom() * 16 - 1.5;
      particlePositions[i * 3 + 2] = -80 + particleRandom() * 86;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: 0x7fe9ff,
      size: 0.075,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // ---------- Targets ----------
    const coreGeometry = new THREE.SphereGeometry(0.6, 28, 20);
    const ringGeometry = new THREE.TorusGeometry(1.06, 0.085, 12, 56);
    const haloGeometry = new THREE.TorusGeometry(1.32, 0.026, 8, 64);
    const dotGeometry = new THREE.SphereGeometry(0.11, 12, 10);
    const dotMaterial = new THREE.MeshBasicMaterial({ color: 0xf4fdff });

    const targets: TargetRuntime[] = [];
    let elapsed = 0;

    const placeTarget = (target: TargetRuntime, stagger: boolean) => {
      const index = targets.indexOf(target);
      target.baseX = (Math.random() * 2 - 1) * 6.4;
      target.baseY = 0.15 + Math.random() * 4.7;
      target.group.position.z = -17 - Math.random() * 25;
      target.ampX = 0.5 + Math.random() * 1.15;
      target.ampY = 0.14 + Math.random() * 0.34;
      target.speed = 0.34 + Math.random() * 0.62;
      target.phase = Math.random() * Math.PI * 2 + Math.max(0, index) * 0.35;
      target.spawnAt = stagger ? elapsed - 0.4 : elapsed;
      target.group.scale.setScalar(0.01);
    };

    for (let index = 0; index < TARGET_COUNT; index += 1) {
      const color = TARGET_COLORS[index % TARGET_COLORS.length];
      const group = new THREE.Group();

      const coreMaterial = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 2.25,
        roughness: 0.2,
        metalness: 0.25,
      });
      const ringMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: color,
        emissiveIntensity: 2.9,
        roughness: 0.22,
        metalness: 0.2,
      });
      const haloMaterial = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.85,
      });

      const core = new THREE.Mesh(coreGeometry, coreMaterial);
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      const halo = new THREE.Mesh(haloGeometry, haloMaterial);
      group.add(core, ring, halo);

      const spin = new THREE.Group();
      for (let dotIndex = 0; dotIndex < 3; dotIndex += 1) {
        const angle = (dotIndex / 3) * Math.PI * 2;
        const dot = new THREE.Mesh(dotGeometry, dotMaterial);
        dot.position.set(Math.cos(angle) * 1.06, Math.sin(angle) * 1.06, 0.04);
        spin.add(dot);
      }
      group.add(spin);

      scene.add(group);
      const runtime: TargetRuntime = {
        group,
        spin,
        baseX: 0,
        baseY: 1.8,
        ampX: 1,
        ampY: 0.25,
        speed: 0.55,
        phase: index,
        spawnAt: -0.4 - index * 0.06,
        colorIndex: index,
      };
      targets.push(runtime);
      placeTarget(runtime, true);
      runtime.spawnAt = elapsed - 0.45 - index * 0.07;
    }

    // ---------- Post-processing ----------
    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(pixelRatio);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(16, 10), 0.82, 0.58, 0.34);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    const resize = () => {
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      composer.setPixelRatio(pixelRatio);
      composer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    // ---------- Interaction ----------
    let aimTargetX = 0;
    let aimTargetY = 0;
    let aimX = 0;
    let aimY = 0;

    const onPointerMove = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      aimTargetX = Math.min(1, Math.max(-1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
      aimTargetY = Math.min(1, Math.max(-1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
    };
    const onPointerLeave = () => {
      aimTargetX = 0;
      aimTargetY = 0;
    };

    const rayOrigin = new THREE.Vector3();
    const rayDirection = new THREE.Vector3();
    const toTarget = new THREE.Vector3();

    const shoot = () => {
      if (pausedRef.current) return;
      camera.updateMatrixWorld();
      camera.getWorldPosition(rayOrigin);
      camera.getWorldDirection(rayDirection);

      let hit: TargetRuntime | null = null;
      let hitDistance = Number.POSITIVE_INFINITY;

      for (const target of targets) {
        if (elapsed - target.spawnAt < 0.26) continue;
        toTarget.copy(target.group.position).sub(rayOrigin);
        const alongRay = toTarget.dot(rayDirection);
        if (alongRay <= 0 || alongRay >= hitDistance) continue;
        const perpendicularSq = toTarget.lengthSq() - alongRay * alongRay;
        if (perpendicularSq <= HIT_RADIUS * HIT_RADIUS) {
          hit = target;
          hitDistance = alongRay;
        }
      }

      const distanceBonus = hitDistance > 36 ? 60 : hitDistance > 25 ? 30 : 0;
      const hitTarget = hit;

      setStats((previous) => {
        const shots = previous.shots + 1;
        if (!hitTarget) {
          return { ...previous, shots, combo: 0 };
        }
        const combo = previous.combo + 1;
        const points = 100 + distanceBonus + Math.min(previous.combo, 8) * 10;
        return {
          score: previous.score + points,
          shots,
          hits: previous.hits + 1,
          combo,
          bestCombo: Math.max(previous.bestCombo, combo),
        };
      });

      if (hitTarget) {
        placeTarget(hitTarget, false);
        hitTarget.spawnAt = elapsed;
        setHitPulse((value) => value + 1);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      event.preventDefault();
      shoot();
    };

    const canvas = renderer.domElement;
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);

    resetImplRef.current = () => {
      pausedRef.current = false;
      targets.forEach((target, index) => {
        placeTarget(target, true);
        target.spawnAt = elapsed - 0.5 - index * 0.06;
      });
      aimTargetX = 0;
      aimTargetY = 0;
    };

    // ---------- Render loop ----------
    let animationFrame = 0;
    let lastFrame = performance.now();

    const animate = (now: number) => {
      animationFrame = requestAnimationFrame(animate);
      const delta = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
      lastFrame = now;
      if (!pausedRef.current) elapsed += delta;

      const aimBlend = 1 - Math.exp(-delta * 10);
      aimX += (aimTargetX - aimX) * aimBlend;
      aimY += (aimTargetY - aimY) * aimBlend;

      camera.rotation.y = -aimX * 0.44;
      camera.rotation.x = -aimY * 0.23;
      camera.position.x = Math.sin(elapsed * 0.37) * 0.06;
      camera.position.y = 2.2 + Math.sin(elapsed * 0.6) * 0.03;

      for (const target of targets) {
        const x = target.baseX + Math.sin(elapsed * target.speed + target.phase) * target.ampX;
        const y = target.baseY + Math.cos(elapsed * target.speed * 0.83 + target.phase) * target.ampY;
        target.group.position.x = x;
        target.group.position.y = y;
        target.group.rotation.z = elapsed * (0.22 + target.colorIndex * 0.035) + target.phase;
        target.spin.rotation.z = -elapsed * (1.2 + target.colorIndex * 0.12);

        const progress = Math.min(1, Math.max(0, (elapsed - target.spawnAt) / 0.28));
        const eased = 1 - Math.pow(1 - progress, 3);
        const scale = 0.01 + eased * 0.99;
        target.group.scale.setScalar(scale);
      }

      particles.position.y = Math.sin(elapsed * 0.16) * 0.3;
      particles.rotation.y = Math.sin(elapsed * 0.05) * 0.03;
      bloomPass.strength = 0.8 + Math.sin(elapsed * 0.9) * 0.03;

      composer.render();
    };
    animationFrame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      resetImplRef.current = null;

      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) {
          material.forEach((entry) => entry.dispose());
        } else if (material) {
          material.dispose();
        }
      });
      composer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, []);

  const togglePaused = useCallback(() => {
    setPaused((value) => !value);
  }, []);

  const resetArena = useCallback(() => {
    resetImplRef.current?.();
    setStats(INITIAL_STATS);
    setHitPulse(0);
    setPaused(false);
  }, []);

  const accuracy = stats.shots === 0 ? 0 : Math.round((stats.hits / stats.shots) * 100);

  if (failed) {
    return (
      <div className="arena-fallback">
        <p>Die 3D-Arena konnte auf diesem Gerät nicht gestartet werden.</p>
        <button type="button" className="btn btn-soft" onClick={() => onFallbackRef.current?.()}>
          2D-Szene anzeigen
        </button>
      </div>
    );
  }

  return (
    <div className={`arena-root${paused ? ' is-paused' : ''}`}>
      <div ref={hostRef} className="arena-canvas-host" />

      <div className="arena-hud">
        <div className="arena-stats">
          <div className="arena-stat">
            <span>Punkte</span>
            <strong>{stats.score.toLocaleString('de-DE')}</strong>
          </div>
          <div className="arena-stat">
            <span>Quote</span>
            <strong>{accuracy}%</strong>
          </div>
          <div className="arena-stat">
            <span>Serie</span>
            <strong className={stats.combo >= 3 ? 'is-hot' : ''}>×{stats.combo}</strong>
          </div>
        </div>

        <div className="arena-badge">
          <span className="pulse-dot" />
          3D-Aim-Arena
        </div>

        {hitPulse > 0 && (
          <div key={hitPulse} className="hit-marker" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
        )}

        {paused && (
          <div className="arena-paused">
            <span>
              <Pause size={14} /> Pausiert
            </span>
          </div>
        )}

        <div className="arena-hint">
          Maus bewegen zum Zielen <span>·</span> Klicken zum Schießen
        </div>

        <div className="arena-controls">
          <button
            type="button"
            className="arena-ctl"
            onClick={togglePaused}
            aria-label={paused ? 'Arena fortsetzen' : 'Arena pausieren'}
            title={paused ? 'Fortsetzen' : 'Pausieren'}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
          <button
            type="button"
            className="arena-ctl"
            onClick={resetArena}
            aria-label="Arena zurücksetzen"
            title="Arena zurücksetzen"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
