import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import {
  getCandyStripeTexture,
  getIceTexture,
  getSnowTexture,
  getWoodTexture,
} from '../../utils/proceduralTextures';

function OuterPineTree({ position, scale = 1 }) {
  const barkTex = useMemo(() => getWoodTexture('#5C3A21', '#3E2513'), []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.24, 1.8, 8]} />
        <meshStandardMaterial map={barkTex} roughness={0.92} />
      </mesh>
      {[
        { y: 1.5, r: 1.35, h: 1.6, c: '#14532D' },
        { y: 2.35, r: 1.05, h: 1.45, c: '#166534' },
        { y: 3.1, r: 0.72, h: 1.25, c: '#15803D' },
      ].map((tier, idx) => (
        <group key={idx}>
          <mesh position={[0, tier.y, 0]} castShadow receiveShadow>
            <coneGeometry args={[tier.r, tier.h, 12]} />
            <meshStandardMaterial color={tier.c} roughness={0.84} />
          </mesh>
          <mesh position={[0, tier.y + tier.h * 0.22, 0]}>
            <coneGeometry args={[tier.r * 0.74, tier.h * 0.56, 12]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function StreetLamp({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.22, 0.32, 12]} />
        <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.65, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 2.9, 10]} />
        <meshStandardMaterial color="#0F172A" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 3.05, 0]}>
        <cylinderGeometry args={[0.2, 0.14, 0.08, 8]} />
        <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 3.28, 0]}>
        <cylinderGeometry args={[0.24, 0.17, 0.38, 6]} />
        <meshStandardMaterial
          color="#FEF3C7"
          emissive="#FBBF24"
          emissiveIntensity={2.1}
          toneMapped={false}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 3.55, 0]}>
        <coneGeometry args={[0.3, 0.22, 6]} />
        <meshStandardMaterial color="#0F172A" metalness={0.75} roughness={0.35} />
      </mesh>
      <mesh position={[0, 3.63, 0]}>
        <coneGeometry args={[0.26, 0.12, 6]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.88} />
      </mesh>
      <pointLight position={[0, 3.22, 0]} color="#FBBF24" intensity={3.2} distance={8.5} decay={1.8} />
    </group>
  );
}

function StringLightsBetween({ points }) {
  const { tubeGeo, bulbs } = useMemo(() => {
    const curvePts = [];
    const bulbList = [];
    for (let i = 0; i < points.length - 1; i += 1) {
      const a = new THREE.Vector3(...points[i]);
      const b = new THREE.Vector3(...points[i + 1]);
      const segs = 12;
      for (let s = 0; s <= segs; s += 1) {
        if (i > 0 && s === 0) continue;
        const u = s / segs;
        const p = new THREE.Vector3().lerpVectors(a, b, u);
        p.y -= Math.sin(u * Math.PI) * 0.65;
        curvePts.push(p);
        if (s > 0 && s < segs && s % 2 === 0) {
          bulbList.push(p.clone());
        }
      }
    }
    const curve = new THREE.CatmullRomCurve3(curvePts);
    return {
      tubeGeo: new THREE.TubeGeometry(curve, 72, 0.018, 6, false),
      bulbs: bulbList,
    };
  }, [points]);

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial color="#1E293B" roughness={0.7} />
      </mesh>
      {bulbs.map((b, idx) => (
        <mesh key={idx} position={[b.x, b.y - 0.04, b.z]}>
          <sphereGeometry args={[0.052, 8, 8]} />
          <meshBasicMaterial color={idx % 3 === 0 ? '#FFD1DC' : '#FDE68A'} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function CandyCane({ position, rotation = [0, 0, 0], scale = 1 }) {
  const stripeTex = useMemo(() => getCandyStripeTexture(), []);
  const caneGeo = useMemo(() => {
    const pts = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.72, 0),
      new THREE.Vector3(0.03, 0.92, 0),
      new THREE.Vector3(0.14, 1.0, 0),
      new THREE.Vector3(0.26, 0.94, 0),
      new THREE.Vector3(0.3, 0.8, 0),
    ];
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.055, 10, false);
  }, []);

  return (
    <mesh position={position} rotation={rotation} scale={scale} geometry={caneGeo} castShadow>
      <meshPhysicalMaterial map={stripeTex} roughness={0.2} clearcoat={0.85} clearcoatRoughness={0.12} />
    </mesh>
  );
}

function ChristmasCottage({ position, rotation }) {
  const woodTex = useMemo(() => getWoodTexture('#854D27', '#582F15'), []);
  const smokeRefs = useRef([]);

  const smokeSeeds = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        offset: i / 7,
        driftX: (i % 2 === 0 ? 1 : -1) * 0.14,
      })),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    smokeRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const seed = smokeSeeds[idx];
      const life = (t * 0.24 + seed.offset) % 1;
      mesh.position.set(
        -0.98 + Math.sin(t * 0.9 + idx) * 0.14 + life * seed.driftX,
        3.55 + life * 2.4,
        -0.55 + Math.cos(t * 0.7 + idx) * 0.12
      );
      const s = 0.22 + life * 0.62;
      mesh.scale.setScalar(s);
      mesh.material.opacity = Math.sin(life * Math.PI) * 0.34;
    });
  });

  const icicles = [-1.45, -1.1, -0.7, -0.3, 0.15, 0.55, 0.95, 1.35];

  return (
    <group position={position} rotation={rotation}>
      {/* Stone Base Foundation */}
      <mesh position={[0, 0.18, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.4, 0.36, 2.7]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.92} />
      </mesh>

      {/* Main Timber Walls */}
      <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.15, 1.85, 2.45]} />
        <meshStandardMaterial map={woodTex} roughness={0.78} />
      </mesh>

      {/* Gable Front & Back */}
      <mesh position={[0, 2.55, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <cylinderGeometry args={[0.02, 2.25, 1.15, 4]} />
        <meshStandardMaterial map={woodTex} roughness={0.78} />
      </mesh>

      {/* Pitched Snowy Roof Left & Right */}
      <mesh position={[-0.95, 2.68, 0]} rotation={[0, 0, 0.62]} castShadow>
        <boxGeometry args={[2.25, 0.16, 2.95]} />
        <meshStandardMaterial color="#7F1D1D" roughness={0.75} />
      </mesh>
      <mesh position={[0.95, 2.68, 0]} rotation={[0, 0, -0.62]} castShadow>
        <boxGeometry args={[2.25, 0.16, 2.95]} />
        <meshStandardMaterial color="#7F1D1D" roughness={0.75} />
      </mesh>

      {/* Thick Snow Blanket on Roof */}
      <mesh position={[-0.95, 2.8, 0]} rotation={[0, 0, 0.62]} receiveShadow>
        <boxGeometry args={[2.32, 0.16, 3.04]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.86} />
      </mesh>
      <mesh position={[0.95, 2.8, 0]} rotation={[0, 0, -0.62]} receiveShadow>
        <boxGeometry args={[2.32, 0.16, 3.04]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.86} />
      </mesh>

      {/* Icicles hanging from Front Eaves */}
      {icicles.map((x, idx) => (
        <mesh key={idx} position={[x, 2.02, 1.48]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.042, 0.24 + (idx % 3) * 0.08, 6]} />
          <meshPhysicalMaterial color="#E0F2FE" roughness={0.12} transmission={0.45} transparent opacity={0.88} />
        </mesh>
      ))}

      {/* Wooden Door + Wreath */}
      <mesh position={[-0.55, 0.98, 1.24]} castShadow>
        <boxGeometry args={[0.76, 1.32, 0.08]} />
        <meshStandardMaterial color="#582F15" roughness={0.7} />
      </mesh>
      <mesh position={[-0.27, 0.96, 1.3]}>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshStandardMaterial color="#FBBF24" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Door Wreath */}
      <group position={[-0.55, 1.26, 1.31]}>
        <mesh>
          <torusGeometry args={[0.2, 0.055, 10, 20]} />
          <meshStandardMaterial color="#166534" roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.19, 0.03]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#E11D48" roughness={0.5} />
        </mesh>
      </group>

      {/* Glowing Divided-Pane Front Window */}
      <group position={[0.72, 1.28, 1.24]}>
        <mesh>
          <boxGeometry args={[0.88, 0.78, 0.08]} />
          <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={1.65} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <boxGeometry args={[0.94, 0.08, 0.04]} />
          <meshStandardMaterial color="#FFFBEB" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <boxGeometry args={[0.08, 0.84, 0.04]} />
          <meshStandardMaterial color="#FFFBEB" roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.44, 0.1]}>
          <boxGeometry args={[1.0, 0.1, 0.22]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
        </mesh>
      </group>

      {/* Side Glowing Window */}
      <group position={[-1.58, 1.28, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.82, 0.72, 0.08]} />
          <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <boxGeometry args={[0.88, 0.07, 0.04]} />
          <meshStandardMaterial color="#FFFBEB" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <boxGeometry args={[0.07, 0.78, 0.04]} />
          <meshStandardMaterial color="#FFFBEB" roughness={0.7} />
        </mesh>
      </group>

      {/* Stone Chimney + Smoke */}
      <mesh position={[-0.98, 2.95, -0.55]} castShadow>
        <boxGeometry args={[0.52, 1.25, 0.52]} />
        <meshStandardMaterial color="#64748B" roughness={0.92} />
      </mesh>
      <mesh position={[-0.98, 3.58, -0.55]}>
        <boxGeometry args={[0.62, 0.12, 0.62]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
      </mesh>
      {smokeSeeds.map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            smokeRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.45, 10, 10]} />
          <meshBasicMaterial color="#E2E8F0" transparent opacity={0.25} depthWrite={false} />
        </mesh>
      ))}

      <pointLight position={[0.4, 1.4, 2.2]} color="#FBBF24" intensity={4.5} distance={9} decay={1.8} />
    </group>
  );
}

function ClassicSleigh({ position, rotation }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Gold Runners */}
      {[-0.48, 0.48].map((x, idx) => (
        <group key={idx} position={[x, 0.12, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <boxGeometry args={[0.06, 0.05, 1.95]} />
            <meshStandardMaterial color="#FBBF24" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.18, 0.96]} rotation={[0.7, 0, 0]}>
            <torusGeometry args={[0.2, 0.032, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#FBBF24" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Red Wooden Sleigh Body */}
      <mesh position={[0, 0.42, -0.05]} castShadow>
        <boxGeometry args={[1.05, 0.45, 1.55]} />
        <meshStandardMaterial color="#BE123C" roughness={0.45} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0.72, -0.74]} rotation={[-0.25, 0, 0]} castShadow>
        <boxGeometry args={[1.05, 0.65, 0.14]} />
        <meshStandardMaterial color="#9F1239" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.66, -0.05]}>
        <boxGeometry args={[1.1, 0.07, 1.58]} />
        <meshStandardMaterial color="#FBBF24" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Stacked Gifts inside Sleigh */}
      <mesh position={[-0.2, 0.76, -0.15]} rotation={[0.1, 0.3, 0]} castShadow>
        <boxGeometry args={[0.42, 0.38, 0.42]} />
        <meshStandardMaterial color="#FFD1DC" roughness={0.5} />
      </mesh>
      <mesh position={[0.22, 0.72, 0.18]} rotation={[0, -0.4, 0.06]} castShadow>
        <boxGeometry args={[0.36, 0.32, 0.36]} />
        <meshStandardMaterial color="#FDE68A" roughness={0.45} />
      </mesh>
      <mesh position={[0.02, 0.98, -0.2]} rotation={[0.08, 0.5, 0]} castShadow>
        <boxGeometry args={[0.32, 0.28, 0.32]} />
        <meshStandardMaterial color="#E11D48" roughness={0.45} />
      </mesh>
    </group>
  );
}

function NorthPoleSign({ position }) {
  const woodTex = useMemo(() => getWoodTexture('#78350F', '#451A03'), []);
  return (
    <group position={position}>
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.08, 1.7, 10]} />
        <meshStandardMaterial map={woodTex} roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.72, 0]}>
        <sphereGeometry args={[0.11, 12, 12]} />
        <meshStandardMaterial color="#FBBF24" metalness={0.7} roughness={0.25} />
      </mesh>
      <group position={[0.14, 1.38, 0]} rotation={[0, 0.25, 0.04]}>
        <mesh castShadow>
          <boxGeometry args={[0.92, 0.28, 0.06]} />
          <meshStandardMaterial color="#BE123C" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[0.9, 0.05, 0.08]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
        </mesh>
      </group>
      <group position={[-0.12, 1.05, 0]} rotation={[0, -0.35, -0.05]}>
        <mesh castShadow>
          <boxGeometry args={[0.84, 0.26, 0.06]} />
          <meshStandardMaterial color="#15803D" roughness={0.65} />
        </mesh>
      </group>
    </group>
  );
}

function ParkBench({ position, rotation = [0, 0, 0] }) {
  const woodTex = useMemo(() => getWoodTexture('#7C2D12', '#431407'), []);
  return (
    <group position={position} rotation={rotation}>
      {[-0.65, 0.65].map((x, idx) => (
        <mesh key={idx} position={[x, 0.22, 0]} castShadow>
          <boxGeometry args={[0.1, 0.44, 0.54]} />
          <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.08, 0.58]} />
        <meshStandardMaterial map={woodTex} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.78, -0.24]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[1.65, 0.42, 0.08]} />
        <meshStandardMaterial map={woodTex} roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.01, -0.27]}>
        <boxGeometry args={[1.62, 0.06, 0.1]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
      </mesh>
    </group>
  );
}

export default function WinterIsland() {
  const snowTex = useMemo(() => getSnowTexture(), []);
  const iceTex = useMemo(() => getIceTexture(), []);
  const woodTex = useMemo(() => getWoodTexture('#6B4423', '#422813'), []);

  const outerTrees = useMemo(() => {
    const trees = [];
    const total = 15;
    for (let i = 0; i < total; i += 1) {
      const angle = (i / (total - 1)) * Math.PI * 1.48 + Math.PI * 0.76;
      const r = 13.0 + (i % 3) * 1.1;
      trees.push({
        position: [Math.cos(angle) * r, 0, Math.sin(angle) * r],
        scale: 0.92 + (i % 4) * 0.16,
      });
    }
    return trees;
  }, []);

  const fencePosts = useMemo(() => {
    const posts = [];
    const total = 22;
    for (let i = 0; i < total; i += 1) {
      const a = (i / total) * Math.PI * 1.55 + Math.PI * 0.72;
      const r = 16.2;
      posts.push({
        x: Math.cos(a) * r,
        z: Math.sin(a) * r,
        a,
      });
    }
    return posts;
  }, []);

  const lamps = useMemo(
    () => [
      [-9.6, 0, 5.6],
      [-10.4, 0, -2.6],
      [0.4, 0, -9.2],
      [10.8, 0, -1.8],
      [10.0, 0, 5.8],
    ],
    []
  );

  const candyCanes = useMemo(
    () => [
      { pos: [-3.0, 0, 5.2], rot: [0, 0.4, 0.05], scale: 0.85 },
      { pos: [-2.1, 0, 6.9], rot: [0, -0.3, -0.04], scale: 0.82 },
      { pos: [2.1, 0, 6.9], rot: [0, 0.5, 0.04], scale: 0.82 },
      { pos: [3.1, 0, 5.2], rot: [0, -0.45, -0.05], scale: 0.85 },
    ],
    []
  );

  return (
    <group>
      {/* Main Spacious Snow Island Base */}
      <mesh position={[0, -0.45, 0]} receiveShadow>
        <cylinderGeometry args={[18.2, 16.5, 0.9, 64]} />
        <meshStandardMaterial map={snowTex} color="#F8FAFC" roughness={0.9} metalness={0.02} />
      </mesh>

      {/* Undulating Island Underside & Ice Rim */}
      <mesh position={[0, -1.65, 0]}>
        <coneGeometry args={[16.8, 2.2, 48]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[18.1, 0.34, 12, 64]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.75} />
      </mesh>

      {/* Frozen Ice Skating Pond (Left / Front-Left Zone) */}
      <group position={[-6.8, 0.025, 2.2]} scale={[1.18, 1, 0.96]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[3.55, 48]} />
          <MeshReflectorMaterial
            blur={[280, 90]}
            resolution={512}
            mixBlur={0.9}
            mixStrength={0.42}
            roughness={0.18}
            depthScale={0.5}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#BAE6FD"
            metalness={0.25}
            map={iceTex}
          />
        </mesh>
        {/* Snow Rim Bank around Pond */}
        <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.6, 0.22, 10, 48]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.88} />
        </mesh>
        <pointLight position={[0, 1.5, 0]} color="#93C5FD" intensity={1.8} distance={8} decay={2} />
      </group>

      {/* Cozy Christmas Cottage */}
      <ChristmasCottage position={[7.4, 0, -4.8]} rotation={[0, -0.62, 0]} />

      {/* Classic Red & Gold Sleigh */}
      <ClassicSleigh position={[7.6, 0.02, 2.9]} rotation={[0, -0.78, 0]} />

      {/* Park Bench & North Pole Sign */}
      <ParkBench position={[-4.0, 0.02, 6.4]} rotation={[0, 0.62, 0]} />
      <NorthPoleSign position={[4.2, 0.02, 1.8]} />

      {/* European Streetlamps + Fairy String Lights framing sides & background */}
      {lamps.map((pos, idx) => (
        <StreetLamp key={idx} position={pos} />
      ))}
      <StringLightsBetween
        points={[
          [-9.6, 3.05, 5.6],
          [-10.4, 3.05, -2.6],
          [0.4, 3.05, -9.2],
          [10.8, 3.05, -1.8],
          [10.0, 3.05, 5.8],
        ]}
      />

      {/* Spiral Candy Canes */}
      {candyCanes.map((c, idx) => (
        <CandyCane key={idx} position={c.pos} rotation={c.rot} scale={c.scale} />
      ))}

      {/* Outer Ring Pine Trees */}
      {outerTrees.map((t, idx) => (
        <OuterPineTree key={idx} position={t.position} scale={t.scale} />
      ))}

      {/* Low Wooden Perimeter Fence */}
      {fencePosts.map((post, idx) => (
        <group key={idx} position={[post.x, 0, post.z]} rotation={[0, -post.a + Math.PI / 2, 0]}>
          <mesh position={[0, 0.36, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.08, 0.72, 8]} />
            <meshStandardMaterial map={woodTex} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.73, 0]}>
            <sphereGeometry args={[0.085, 8, 8]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
          </mesh>
          {idx < fencePosts.length - 1 && (
            <mesh position={[1.75, 0.45, 0]}>
              <boxGeometry args={[3.5, 0.07, 0.06]} />
              <meshStandardMaterial map={woodTex} roughness={0.88} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}
