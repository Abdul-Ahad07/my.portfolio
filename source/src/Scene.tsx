import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollState, pointerState } from './state';

const CYAN = '#19D3FF';
const VIOLET = '#7C5CFF';

function smooth(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function lerpKeys(keys: [number, number][], p: number) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [p0, v0] = keys[i];
    const [p1, v1] = keys[i + 1];
    if (p >= p0 && p <= p1) {
      const t = (p - p0) / (p1 - p0);
      return v0 + (v1 - v0) * t;
    }
  }
  return keys[keys.length - 1][1];
}

/* 0% hero three-quarter → 25% side → 50% front → 75% back → 100% front */
const ROT_Y: [number, number][] = [
  [0, -0.62],
  [0.2, 0.62],
  [0.45, 0.08],
  [0.74, Math.PI * 0.86],
  [1, 0.22],
];

/* ---------- canvas textures ---------- */
function makeScreenTexture() {
  const cv = document.createElement('canvas');
  cv.width = 640;
  cv.height = 400;
  const c = cv.getContext('2d')!;

  const g = c.createLinearGradient(0, 0, 640, 400);
  g.addColorStop(0, '#04101c');
  g.addColorStop(1, '#071226');
  c.fillStyle = g;
  c.fillRect(0, 0, 640, 400);

  /* faint grid */
  c.strokeStyle = 'rgba(25,211,255,0.07)';
  c.lineWidth = 1;
  for (let x = 0; x < 640; x += 32) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, 400);
    c.stroke();
  }
  for (let y = 0; y < 400; y += 32) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(640, y);
    c.stroke();
  }

  c.fillStyle = 'rgba(25,211,255,0.12)';
  c.fillRect(0, 0, 640, 34);
  ['#19D3FF', '#7C5CFF', '#39FF88'].forEach((col, i) => {
    c.beginPath();
    c.arc(20 + i * 20, 17, 6, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
  });

  const lines: [string, string][] = [
    ['#7C8AA5', 'const abdul = {'],
    ['#19D3FF', "  role: 'Developer & Designer',"],
    ['#EAF2FF', "  city: 'Bahawalpur, Pakistan',"],
    ['#7C5CFF', '  builds: [Websites, AndroidApps, AITools],'],
    ['#7C8AA5', '};'],
    ['', ''],
    ['#39FF88', 'abdul.ship();'],
  ];
  c.font = '20px ui-monospace, Menlo, Consolas, monospace';
  lines.forEach(([col, text], i) => {
    if (!text) return;
    c.fillStyle = col;
    c.shadowColor = col;
    c.shadowBlur = 8;
    c.fillText(text, 24, 76 + i * 34);
  });
  c.shadowBlur = 0;

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeKeyboardTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 256;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#070f1c';
  c.fillRect(0, 0, 512, 256);

  const cols = 14;
  const rows = 5;
  const pad = 6;
  const kw = (512 - pad * (cols + 1)) / cols;
  const kh = (256 - pad * (rows + 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = pad + col * (kw + pad);
      const y = pad + r * (kh + pad);
      c.fillStyle = '#10243a';
      c.beginPath();
      (c as any).roundRect(x, y, kw, kh, 3);
      c.fill();
      c.strokeStyle = 'rgba(25,211,255,0.22)';
      c.lineWidth = 1;
      c.stroke();
    }
  }
  c.fillStyle = '#10243a';
  c.beginPath();
  (c as any).roundRect(pad + 3 * (kw + pad), pad + 4 * (kh + pad), kw * 6 + pad * 5, kh, 3);
  c.fill();
  c.strokeStyle = 'rgba(25,211,255,0.22)';
  c.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeChipTexture() {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#05101c';
  c.fillRect(0, 0, 128, 128);
  c.strokeStyle = CYAN;
  c.lineWidth = 4;
  c.strokeRect(10, 10, 108, 108);
  c.fillStyle = CYAN;
  c.shadowColor = CYAN;
  c.shadowBlur = 14;
  c.font = 'bold 56px "Space Grotesk", Arial, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('AI', 64, 68);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeShadowTexture() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const c = cv.getContext('2d')!;
  const g = c.createRadialGradient(128, 128, 8, 128, 128, 126);
  g.addColorStop(0, 'rgba(25,211,255,0.30)');
  g.addColorStop(0.45, 'rgba(25,211,255,0.10)');
  g.addColorStop(1, 'rgba(25,211,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(cv);
}

/* ---------- floating particles ---------- */
function Particles() {
  const ref = useRef<THREE.Points>(null);

  const geo = useMemo(() => {
    const n = 320;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 11;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 9 - 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useFrame((s) => {
    if (ref.current) {
      ref.current.rotation.y = s.clock.elapsedTime * 0.018;
      ref.current.position.y = Math.sin(s.clock.elapsedTime * 0.25) * 0.15;
    }
  });

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial
        color={CYAN}
        size={0.035}
        transparent
        opacity={0.6}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/* ---------- the laptop, built from three.js shapes only ---------- */
function Laptop() {
  const group = useRef<THREE.Group>(null);
  const screen = useRef<THREE.Group>(null);
  const base = useRef<THREE.Group>(null);
  const chip = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);

  const { size } = useThree();
  const screenTex = useMemo(makeScreenTexture, []);
  const keyTex = useMemo(makeKeyboardTexture, []);
  const chipTex = useMemo(makeChipTexture, []);
  const shadowTex = useMemo(makeShadowTexture, []);

  const reduce = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  useFrame((state) => {
    const g = group.current;
    if (!g) return;

    const p = reduce ? 0 : scrollState.p;
    const t = state.clock.elapsedTime;
    const mobile = size.width < 768;

    /* position: right side on desktop, above the text on phones */
    g.position.x = mobile ? 0 : 1.25;
    g.position.y = (mobile ? 1.18 : 0.05) + (reduce ? 0 : Math.sin(t * 0.8) * 0.07);
    g.scale.setScalar(mobile ? 0.55 : 1);

    /* lean toward the mouse, turn with the scroll */
    g.rotation.y = (reduce ? -0.45 : lerpKeys(ROT_Y, p)) + pointerState.x * 0.22;
    g.rotation.x = reduce ? 0.05 : -0.04 + pointerState.y * 0.09;

    /* exploded view: 50% of the story */
    const e0 = reduce ? 0 : smooth(0.36, 0.5, p) * (1 - smooth(0.68, 0.8, p));
    const e = e0 * (mobile ? 0.55 : 1);

    if (screen.current) {
      screen.current.position.y = e * 0.55;
      screen.current.position.z = -e * 0.22;
      screen.current.rotation.x = -0.26 - e * 0.25;
    }
    if (base.current) {
      base.current.position.y = -e * 0.32;
    }
    if (chip.current) {
      chip.current.position.set(
        1.7 + e * 0.6,
        0.35 + e * 0.6 + Math.sin(t * 1.3) * 0.04,
        0.2 + e * 0.15
      );
      chip.current.rotation.y = t * 0.35;
    }
    if (ring.current) {
      ring.current.rotation.z = t * 0.12;
      ring.current.rotation.x = Math.sin(t * 0.3) * 0.12;
    }
  });

  return (
    <group ref={group}>
      {/* glow ring behind the laptop */}
      <mesh ref={ring} position={[0, 0.2, -1.6]}>
        <torusGeometry args={[2.5, 0.012, 8, 140]} />
        <meshBasicMaterial color={CYAN} transparent opacity={0.55} />
      </mesh>
      <mesh position={[0, 0.2, -1.62]}>
        <torusGeometry args={[2.15, 0.008, 8, 140]} />
        <meshBasicMaterial color={VIOLET} transparent opacity={0.45} />
      </mesh>

      {/* soft glow below */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.95, 0.1]}>
        <planeGeometry args={[6.2, 4.6]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      {/* keyboard base */}
      <group ref={base}>
        <mesh>
          <boxGeometry args={[2.4, 0.09, 1.6]} />
          <meshStandardMaterial
            color="#0d1a2b"
            metalness={0.65}
            roughness={0.32}
            emissive={CYAN}
            emissiveIntensity={0.05}
          />
        </mesh>
        <mesh position={[0, 0.052, 0.06]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.12, 1.0]} />
          <meshStandardMaterial map={keyTex} roughness={0.6} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.05, 0.6]}>
          <boxGeometry args={[0.62, 0.012, 0.34]} />
          <meshStandardMaterial color="#16324c" metalness={0.5} roughness={0.35} />
        </mesh>
      </group>

      {/* screen (hinged at the back edge) */}
      <group ref={screen} position={[0, 0, -0.8]}>
        <group rotation={[-0.26, 0, 0]}>
          <mesh position={[0, 0.76, 0]}>
            <boxGeometry args={[2.4, 1.52, 0.07]} />
            <meshStandardMaterial
              color="#0b1626"
              metalness={0.65}
              roughness={0.3}
              emissive={CYAN}
              emissiveIntensity={0.06}
            />
          </mesh>
          <mesh position={[0, 0.76, 0.04]}>
            <planeGeometry args={[2.2, 1.34]} />
            <meshBasicMaterial map={screenTex} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* AI chip — the third part of the exploded view */}
      <group ref={chip} position={[1.7, 0.35, 0.2]}>
        <mesh>
          <boxGeometry args={[0.44, 0.44, 0.08]} />
          <meshStandardMaterial
            color="#0b1a2a"
            metalness={0.6}
            roughness={0.3}
            emissive={CYAN}
            emissiveIntensity={0.6}
          />
        </mesh>
        <mesh position={[0, 0, 0.046]}>
          <planeGeometry args={[0.36, 0.36]} />
          <meshBasicMaterial map={chipTex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- the canvas ---------- */
export default function Scene() {
  const mobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <div className="scene">
      <Canvas
        dpr={mobile ? 1 : [1, 1.5]}
        camera={{ position: [0, 0.35, 6.6], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <fog attach="fog" args={['#05060f', 9, 26]} />

        <ambientLight intensity={0.55} />
        <directionalLight position={[3, 5, 4]} intensity={2.2} color="#dff4ff" />
        <directionalLight position={[-4, 2, -3]} intensity={2.4} color={VIOLET} />
        <pointLight position={[2, 1.6, 2.4]} intensity={28} color={CYAN} />
        <pointLight position={[-2.4, -1.2, 1.6]} intensity={16} color={VIOLET} />

        {/* glowing grid floor */}
        <gridHelper args={[60, 60, CYAN, '#0d2838']} position={[0, -1.25, 0]} />

        <Particles />
        <Laptop />
      </Canvas>
    </div>
  );
}
