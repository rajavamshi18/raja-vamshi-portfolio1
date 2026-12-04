import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { STATES } from './heroDirector.js';

const COLORS = {
  skin: '#f1c4a3',
  skinShade: '#e5ad8c',
  hair: '#2c1f1b',
  shirt: '#f7f4f1',
  shirtShade: '#ebe5e1',
  eye: '#3a2620',
  lip: '#b85563',
  blush: '#f0a0a8',
  headset: '#f2f0ef',
  cushion: '#d9d3d1',
  laptop: '#dfe2e6',
  laptopDark: '#c9cdd3',
};

const glowTexture = (() => {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.55, 'rgba(255,250,251,0.9)');
  g.addColorStop(1, 'rgba(255,245,247,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
})();

const ARM_REST = { sx: -0.6, sy: 0, sz: 0.3, ex: -0.85, ez: 0 };

function mirror(arm) {
  return { ...arm, sy: -arm.sy, sz: -arm.sz, ez: -arm.ez };
}

function basePose() {
  return {
    headX: 0.26, headY: 0, headZ: 0, torsoY: 0,
    eyeX: 0, eyeY: -0.7, brow: 0, smile: 0.35, mouthOpen: 0,
    headset: 0, finger: 0,
    r: { ...ARM_REST },
    l: mirror(ARM_REST),
  };
}

function targetsFor(director, now) {
  const p = basePose();
  const t = director.elapsed(now);

  switch (director.state) {
    case STATES.WORKING: {
      const type = now * 0.018;
      p.r.ex += Math.sin(type) * 0.06;
      p.l.ex += Math.sin(type + Math.PI) * 0.06;
      p.headZ = Math.sin(now * 0.0012) * 0.025;
      break;
    }
    case STATES.LOOK_LEFT:
    case STATES.LOOK_RIGHT: {
      const dir = director.state === STATES.LOOK_LEFT ? -1 : 1;
      p.headY = 0.62 * dir;
      p.headX = 0.02;
      p.headZ = -0.06 * dir;
      p.torsoY = 0.14 * dir;
      p.eyeX = dir;
      p.eyeY = 0;
      p.brow = 0.35;
      p.smile = 0.2;
      break;
    }
    case STATES.GREETING: {
      const phase = director.greetingPhase(now).name;
      p.headX = -0.04;
      p.eyeY = 0;
      p.brow = 0.8;
      p.smile = 0.75;
      p.mouthOpen = 0.45;
      if (phase === 'headsetOff') {
        const lifted = t < 1350;
        p.r = lifted
          ? { sx: -0.2, sy: 0, sz: -2.08, ex: 0, ez: -1.95 }
          : { sx: -0.5, sy: 0, sz: -0.9, ex: 0, ez: -2.6 };
        p.l = mirror(p.r);
        p.headset = t > 1150 ? 1 : 0;
      } else if (phase === 'wave' || phase === 'point') {
        p.headset = 1;
      }
      if (phase === 'wave') {
        p.r = { sx: -0.25, sy: 0, sz: -2.35, ex: 0, ez: -0.75 + Math.sin(now * 0.013) * 0.45 };
        p.headZ = 0.1;
        p.smile = 1;
        p.mouthOpen = 0.55;
        p.brow = 0.6;
      } else if (phase === 'point') {
        p.r = { sx: -0.55, sy: 0, sz: -0.75, ex: -0.55, ez: 0.15 };
        p.finger = 1;
        p.headX = 0.06;
        p.headZ = -0.06;
        p.smile = 1;
        p.mouthOpen = 0.2;
        p.brow = 0.5;
      }
      break;
    }
    default:
      break;
  }
  return p;
}

const { damp, lerp } = THREE.MathUtils;

function dampArm(cur, target, lambda, dt) {
  for (const k of ['sx', 'sy', 'sz', 'ex', 'ez']) cur[k] = damp(cur[k], target[k], lambda, dt);
}

function applyArm(shoulder, elbow, a) {
  shoulder.rotation.set(a.sx, a.sy, a.sz);
  elbow.rotation.set(a.ex, 0, a.ez);
}

function Arm({ side, shoulderRef, elbowRef, fingerRef }) {
  const x = side === 'right' ? -0.225 : 0.225;
  return (
    <group ref={shoulderRef} position={[x, 1.24, 0]}>
      <mesh position={[0, -0.13, 0]}>
        <capsuleGeometry args={[0.055, 0.19, 6, 16]} />
        <meshStandardMaterial color={COLORS.shirt} roughness={0.85} />
      </mesh>
      <group ref={elbowRef} position={[0, -0.27, 0]}>
        <mesh position={[0, -0.12, 0]}>
          <capsuleGeometry args={[0.044, 0.17, 6, 16]} />
          <meshStandardMaterial color={COLORS.skin} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.255, 0]} scale={[1, 1.1, 0.8]}>
          <sphereGeometry args={[0.052, 20, 16]} />
          <meshStandardMaterial color={COLORS.skin} roughness={0.7} />
        </mesh>
        {fingerRef && (
          <mesh ref={fingerRef} position={[0, -0.32, 0.01]}>
            <capsuleGeometry args={[0.014, 0.06, 4, 8]} />
            <meshStandardMaterial color={COLORS.skin} roughness={0.7} />
          </mesh>
        )}
      </group>
    </group>
  );
}

function Eye({ x, irisRef }) {
  return (
    <group position={[x, 0, 0]}>
      <mesh scale={[1, 1.2, 0.5]}>
        <sphereGeometry args={[0.036, 24, 16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>
      <group ref={irisRef}>
        <mesh position={[0, 0, 0.012]} scale={[1, 1.15, 0.6]}>
          <sphereGeometry args={[0.025, 20, 16]} />
          <meshStandardMaterial color={COLORS.eye} roughness={0.25} />
        </mesh>
        <mesh position={[0.008, 0.011, 0.026]}>
          <sphereGeometry args={[0.0075, 10, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
}

function CharacterRig({ director }) {
  const torso = useRef();
  const head = useRef();
  const eyes = useRef();
  const irisL = useRef();
  const irisR = useRef();
  const browL = useRef();
  const browR = useRef();
  const smile = useRef();
  const mouth = useRef();
  const headsetPivot = useRef();
  const headsetInner = useRef();
  const rShoulder = useRef();
  const rElbow = useRef();
  const lShoulder = useRef();
  const lElbow = useRef();
  const finger = useRef();
  const cur = useRef(basePose());

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const now = performance.now();
    const tg = targetsFor(director, now);
    const c = cur.current;

    for (const k of ['headX', 'headY', 'headZ', 'torsoY', 'eyeX', 'eyeY', 'brow', 'smile', 'mouthOpen', 'finger']) {
      c[k] = damp(c[k], tg[k], 7, dt);
    }
    c.headset = damp(c.headset, tg.headset, 4.5, dt);
    dampArm(c.r, tg.r, 9, dt);
    dampArm(c.l, tg.l, 9, dt);

    const breathe = Math.sin(now * 0.002) * 0.006;
    torso.current.rotation.y = c.torsoY;
    torso.current.position.y = breathe;
    head.current.rotation.set(c.headX, c.headY, c.headZ);

    const blinkCycle = now % 4200;
    eyes.current.scale.y = blinkCycle < 120 ? 0.12 : 1;
    for (const iris of [irisL.current, irisR.current]) {
      iris.position.x = c.eyeX * 0.009;
      iris.position.y = c.eyeY * 0.008;
    }
    browL.current.position.y = 0.228 + c.brow * 0.016;
    browR.current.position.y = 0.228 + c.brow * 0.016;
    smile.current.scale.set(0.8 + c.smile * 0.45, 0.6 + c.smile * 0.6, 1);
    mouth.current.scale.set(1, Math.max(c.mouthOpen, 0.001), 0.4);
    mouth.current.visible = c.mouthOpen > 0.02;

    const h = c.headset;
    headsetPivot.current.rotation.set(c.headX * (1 - h), c.headY * (1 - h), c.headZ * (1 - h));
    headsetInner.current.position.set(0, lerp(0.19, -0.07, h), lerp(0, 0.015, h));
    headsetInner.current.rotation.x = lerp(0, -1.5, h);

    applyArm(rShoulder.current, rElbow.current, c.r);
    applyArm(lShoulder.current, lElbow.current, c.l);
    finger.current.scale.setScalar(Math.max(c.finger, 0.001));
  });

  return (
    <group>
      {/* Desk: a soft white disc that fades into the page glow */}
      <mesh position={[0, 0.84, 0.05]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.6, 1, 1]}>
        <circleGeometry args={[0.75, 64]} />
        <meshBasicMaterial map={glowTexture} transparent depthWrite={false} />
      </mesh>

      {/* Laptop: the lid faces the character, so the viewer sees its back */}
      <group position={[0, 0.84, 0.14]}>
        <mesh position={[0, 0.011, 0]}>
          <boxGeometry args={[0.52, 0.022, 0.36]} />
          <meshStandardMaterial color={COLORS.laptopDark} roughness={0.45} />
        </mesh>
        <group position={[0, 0.022, 0.175]} rotation={[0.2, 0, 0]}>
          <mesh position={[0, 0.17, 0]}>
            <boxGeometry args={[0.52, 0.34, 0.016]} />
            <meshStandardMaterial color={COLORS.laptop} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.18, 0.0085]}>
            <circleGeometry args={[0.026, 32]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.35} />
          </mesh>
        </group>
      </group>

      {/* Character */}
      <group ref={torso} position={[0, 0, -0.25]}>
        <mesh position={[0, 1.03, 0]} scale={[1.15, 1, 0.75]}>
          <capsuleGeometry args={[0.19, 0.32, 8, 24]} />
          <meshStandardMaterial color={COLORS.shirt} roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.33, 0.02]} rotation={[0.25, 0, 0]}>
          <torusGeometry args={[0.07, 0.018, 8, 24]} />
          <meshStandardMaterial color={COLORS.shirtShade} roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.34, 0]}>
          <cylinderGeometry args={[0.048, 0.052, 0.1, 16]} />
          <meshStandardMaterial color={COLORS.skinShade} roughness={0.7} />
        </mesh>

        <group ref={head} position={[0, 1.37, 0]}>
          <mesh position={[0, 0.17, 0]} scale={[1, 1.06, 0.95]}>
            <sphereGeometry args={[0.17, 40, 32]} />
            <meshStandardMaterial color={COLORS.skin} roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.2, -0.045]}>
            <sphereGeometry args={[0.18, 40, 32]} />
            <meshStandardMaterial color={COLORS.hair} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.292, 0.075]} scale={[1.25, 0.42, 0.8]}>
            <sphereGeometry args={[0.12, 32, 16]} />
            <meshStandardMaterial color={COLORS.hair} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.385, -0.07]}>
            <sphereGeometry args={[0.075, 24, 16]} />
            <meshStandardMaterial color={COLORS.hair} roughness={0.8} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0.168 * s, 0.16, 0]}>
              <sphereGeometry args={[0.03, 12, 10]} />
              <meshStandardMaterial color={COLORS.skinShade} roughness={0.7} />
            </mesh>
          ))}

          <group ref={eyes} position={[0, 0.168, 0.143]}>
            <Eye x={-0.062} irisRef={irisR} />
            <Eye x={0.062} irisRef={irisL} />
          </group>
          <mesh ref={browR} position={[-0.062, 0.228, 0.156]} rotation={[0, 0, -0.12]}>
            <boxGeometry args={[0.052, 0.009, 0.01]} />
            <meshStandardMaterial color={COLORS.hair} />
          </mesh>
          <mesh ref={browL} position={[0.062, 0.228, 0.156]} rotation={[0, 0, 0.12]}>
            <boxGeometry args={[0.052, 0.009, 0.01]} />
            <meshStandardMaterial color={COLORS.hair} />
          </mesh>
          <mesh position={[0, 0.118, 0.168]}>
            <sphereGeometry args={[0.015, 12, 10]} />
            <meshStandardMaterial color={COLORS.skinShade} roughness={0.7} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0.098 * s, 0.1, 0.132]} scale={[1, 0.7, 0.3]}>
              <sphereGeometry args={[0.026, 12, 10]} />
              <meshBasicMaterial color={COLORS.blush} transparent opacity={0.55} />
            </mesh>
          ))}
          <mesh ref={smile} position={[0, 0.078, 0.158]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.026, 0.0055, 8, 20, Math.PI]} />
            <meshStandardMaterial color={COLORS.lip} roughness={0.5} />
          </mesh>
          <mesh ref={mouth} position={[0, 0.07, 0.152]}>
            <sphereGeometry args={[0.022, 16, 12]} />
            <meshStandardMaterial color="#7d2c38" roughness={0.6} />
          </mesh>
        </group>

        <group ref={headsetPivot} position={[0, 1.37, 0]}>
          <group ref={headsetInner}>
            <mesh>
              <torusGeometry args={[0.188, 0.016, 10, 40, Math.PI]} />
              <meshStandardMaterial color={COLORS.headset} roughness={0.4} />
            </mesh>
            {[-1, 1].map((s) => (
              <group key={s} position={[0.19 * s, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <mesh>
                  <cylinderGeometry args={[0.05, 0.05, 0.04, 28]} />
                  <meshStandardMaterial color={COLORS.headset} roughness={0.4} />
                </mesh>
                <mesh position={[0, -0.022 * s, 0]}>
                  <cylinderGeometry args={[0.042, 0.042, 0.012, 28]} />
                  <meshStandardMaterial color={COLORS.cushion} roughness={0.8} />
                </mesh>
              </group>
            ))}
          </group>
        </group>

        <Arm side="right" shoulderRef={rShoulder} elbowRef={rElbow} fingerRef={finger} />
        <Arm side="left" shoulderRef={lShoulder} elbowRef={lElbow} />
      </group>
    </group>
  );
}

function CameraRig() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / size.height;
    const halfTan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const fitWidth = 0.68 / (halfTan * aspect);
    const distance = Math.max(2.75, fitWidth);
    camera.position.set(0, 1.5, distance);
    camera.lookAt(0, 1.3, 0);
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

export default function Character3D({ director, active = true }) {
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 26, near: 0.1, far: 50, position: [0, 1.42, 3.1] }}
      gl={{ antialias: true, alpha: true }}
      aria-label="Animated 3D character working on a laptop"
      role="img"
    >
      <ambientLight intensity={0.95} />
      <hemisphereLight args={['#ffffff', '#f1cfd5', 0.7]} />
      <directionalLight position={[2.5, 4, 3]} intensity={1.5} />
      <directionalLight position={[-3, 2, 2]} intensity={0.45} color="#ffe9ec" />
      <CharacterRig director={director} />
      <CameraRig />
    </Canvas>
  );
}
