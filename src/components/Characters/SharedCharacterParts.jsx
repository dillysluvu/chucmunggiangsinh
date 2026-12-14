import React, { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, useAnimations, useGLTF } from '@react-three/drei';
import { getKnitBumpTexture } from '../../utils/proceduralTextures';

class GlbErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function LoadedGlbModel({ url, scale = 1 }) {
  const group = useRef();
  const gltf = useGLTF(url);
  const { actions } = useAnimations(gltf.animations, group);

  useEffect(() => {
    const firstAction = Object.values(actions || {})[0];
    if (firstAction) {
      firstAction.reset().fadeIn(0.25).play();
    }
  }, [actions]);

  return (
    <group ref={group} scale={scale}>
      <primitive object={gltf.scene.clone()} />
    </group>
  );
}

export function OptionalGlbWrapper({ url, scale = 1, fallback }) {
  if (!url) return fallback;
  return (
    <GlbErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <LoadedGlbModel url={url} scale={scale} />
      </Suspense>
    </GlbErrorBoundary>
  );
}

export function SoulfulEyes({
  eyeColor = '#111827',
  eyeRadiusX = 0.048,
  eyeRadiusY = 0.068,
  spacing = 0.21,
  posY = 0.01,
  posZ = 0.44,
  isHappy = false,
  blinkOffset = 0,
}) {
  const normalEyesRef = useRef();

  useFrame(({ clock }) => {
    if (!normalEyesRef.current || isHappy) return;
    const t = (clock.getElapsedTime() + blinkOffset) % 3.8;
    const blink = t > 3.62 ? Math.max(0.08, Math.abs(Math.cos(((t - 3.62) / 0.18) * Math.PI))) : 1;
    normalEyesRef.current.scale.y = blink;
  });

  return (
    <group position={[0, posY, posZ]}>
      <group ref={normalEyesRef} visible={!isHappy}>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * spacing, 0, 0]}>
            <mesh scale={[1, eyeRadiusY / eyeRadiusX, 0.55]}>
              <sphereGeometry args={[eyeRadiusX, 16, 16]} />
              <meshPhysicalMaterial
                color={eyeColor}
                roughness={0.08}
                metalness={0.05}
                clearcoat={1}
                clearcoatRoughness={0.04}
              />
            </mesh>
            {/* Primary upper catchlight */}
            <mesh position={[side * 0.012 + 0.01, eyeRadiusY * 0.34, eyeRadiusX * 0.52]}>
              <sphereGeometry args={[eyeRadiusX * 0.28, 10, 10]} />
              <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
            </mesh>
            {/* Secondary lower catchlight */}
            <mesh position={[-side * 0.01 - 0.008, -eyeRadiusY * 0.24, eyeRadiusX * 0.5]}>
              <sphereGeometry args={[eyeRadiusX * 0.14, 8, 8]} />
              <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Happy curved ^ ^ eyes */}
      <group visible={isHappy}>
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * spacing, -0.01, 0.01]}
            rotation={[0, 0, 0.15 * side]}
          >
            <torusGeometry args={[eyeRadiusX * 1.15, 0.015, 8, 18, Math.PI]} />
            <meshStandardMaterial color={eyeColor} roughness={0.25} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function SoftBlushCheeks({ spacing = 0.32, posY = -0.09, posZ = 0.41, color = '#FDA4AF' }) {
  return (
    <group position={[0, posY, posZ]}>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * spacing, 0, 0]} rotation={[0, side * 0.36, 0]}>
          <mesh scale={[1.45, 0.85, 0.3]}>
            <sphereGeometry args={[0.068, 14, 12]} />
            <meshStandardMaterial color={color} transparent opacity={0.42} roughness={0.9} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0, 0.006]} scale={[1.05, 0.62, 0.3]}>
            <sphereGeometry args={[0.056, 12, 10]} />
            <meshStandardMaterial color="#FB7185" transparent opacity={0.38} roughness={0.9} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function KnitScarf({ y = 0.52, color = '#E11D48', accentColor = '#FFFFFF' }) {
  const knitBump = useMemo(() => getKnitBumpTexture(), []);
  return (
    <group position={[0, y, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.27, 0.095, 14, 28]} />
        <meshStandardMaterial color={color} bumpMap={knitBump} bumpScale={0.018} roughness={0.92} />
      </mesh>
      <mesh position={[0.17, -0.14, 0.24]} rotation={[0.18, 0.15, -0.15]} castShadow>
        <boxGeometry args={[0.11, 0.28, 0.055]} />
        <meshStandardMaterial color={color} bumpMap={knitBump} bumpScale={0.018} roughness={0.92} />
      </mesh>
      <mesh position={[0.19, -0.27, 0.26]} rotation={[0.18, 0.15, -0.15]}>
        <boxGeometry args={[0.115, 0.05, 0.06]} />
        <meshStandardMaterial color={accentColor} roughness={0.95} />
      </mesh>
    </group>
  );
}

export function HeartBurst({ activeKey }) {
  const groupRef = useRef();
  const startTimeRef = useRef(0);

  const heartGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.05);
    s.bezierCurveTo(0, 0.11, -0.09, 0.11, -0.09, 0.04);
    s.bezierCurveTo(-0.09, -0.02, 0, -0.06, 0, -0.1);
    s.bezierCurveTo(0, -0.06, 0.09, -0.02, 0.09, 0.04);
    s.bezierCurveTo(0.09, 0.11, 0, 0.11, 0, 0.05);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    geo.center();
    return geo;
  }, []);

  const particles = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => ({
        angle: (i / 8) * Math.PI * 2,
        speed: 0.75 + (i % 3) * 0.25,
        radius: 0.32 + (i % 2) * 0.22,
        scale: 0.7 + (i % 3) * 0.25,
        color: i % 2 === 0 ? '#FB7185' : '#FFD1DC',
      })),
    []
  );

  useEffect(() => {
    if (activeKey > 0) {
      startTimeRef.current = performance.now();
    }
  }, [activeKey]);

  useFrame(() => {
    if (!groupRef.current || activeKey === 0) return;
    const elapsed = (performance.now() - startTimeRef.current) / 1000;
    const active = elapsed < 1.8;
    groupRef.current.visible = active;
    if (!active) return;

    const u = elapsed / 1.8;
    groupRef.current.children.forEach((child, idx) => {
      const p = particles[idx];
      const rise = u * 1.45 * p.speed;
      const spread = 0.2 + u * p.radius;
      child.position.set(
        Math.cos(p.angle + u * 1.4) * spread,
        0.95 + rise,
        Math.sin(p.angle + u * 1.4) * spread
      );
      child.rotation.y = u * 4 + idx;
      const s = p.scale * Math.sin(Math.min(1, u) * Math.PI);
      child.scale.setScalar(Math.max(0.001, s));
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {particles.map((p, idx) => (
        <mesh key={idx} geometry={heartGeo}>
          <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.65} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

export function SpeechBubble({ text, visible, height = 1.65 }) {
  if (!visible || !text) return null;
  return (
    <Html position={[0, height, 0]} center distanceFactor={11} zIndexRange={[20, 0]}>
      <div className="pointer-events-none max-w-[210px] rounded-2xl border border-pink-200/70 bg-slate-900/80 px-3 py-2 text-center text-xs font-semibold leading-snug text-pink-50 shadow-lg backdrop-blur-md">
        {text}
      </div>
    </Html>
  );
}
