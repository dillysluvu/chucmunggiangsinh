import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, Stars } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import ChristmasTree from '../Tree/ChristmasTree';
import WinterIsland from '../Scenery/WinterIsland';
import MemoryGifts from '../Scenery/MemoryGifts';
import CharacterSystem from '../Characters/CharacterSystem';
import Snowfall from '../Snow/Snowfall';

function PastelNightSky() {
  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: new THREE.Color('#0F172A') },
          uMid: { value: new THREE.Color('#1E1B4B') },
          uHorizon: { value: new THREE.Color('#582854') },
          uGlow: { value: new THREE.Color('#FFD1DC') },
        },
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uTop;
          uniform vec3 uMid;
          uniform vec3 uHorizon;
          uniform vec3 uGlow;
          varying vec3 vWorldPos;
          void main() {
            float h = normalize(vWorldPos).y;
            float t1 = smoothstep(-0.1, 0.35, h);
            float t2 = smoothstep(0.25, 0.85, h);
            vec3 col = mix(uHorizon, uMid, t1);
            col = mix(col, uTop, t2);
            float rim = exp(-abs(h - 0.04) * 9.0) * 0.35;
            col = mix(col, uGlow, rim);
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    []
  );

  return (
    <group>
      <mesh material={skyMat}>
        <sphereGeometry args={[75, 32, 24]} />
      </mesh>
      {/* Glowing Crescent Moon */}
      <group position={[-18, 22, -32]}>
        <mesh>
          <sphereGeometry args={[2.1, 24, 24]} />
          <meshBasicMaterial color="#FEF9C3" toneMapped={false} />
        </mesh>
        <mesh position={[0.7, 0.35, 0.65]}>
          <sphereGeometry args={[1.9, 24, 24]} />
          <meshBasicMaterial color="#131936" />
        </mesh>
      </group>
      <Stars radius={42} depth={25} count={1400} factor={3.2} saturation={0.35} fade speed={0.6} />
    </group>
  );
}

function ResponsiveCameraRig({ controlsRef, resetTrigger }) {
  const { camera, size } = useThree();
  const isPortrait = size.width < size.height;

  useEffect(() => {
    const targetPos = isPortrait ? [0, 7.6, 23.5] : [0, 6.2, 18.2];
    camera.position.set(...targetPos);
    camera.fov = isPortrait ? 52 : 44;
    camera.updateProjectionMatrix();
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 2.5, 0.6);
      controlsRef.current.update();
    }
  }, [isPortrait, camera, controlsRef, resetTrigger]);

  return null;
}

function AuroraVeil() {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.12) * 0.25;
    }
  });
  return (
    <mesh ref={ref} position={[0, 17, -26]} rotation={[0.45, 0, 0]}>
      <torusGeometry args={[16, 1.4, 8, 48, Math.PI * 0.75]} />
      <meshBasicMaterial color="#F9A8D4" transparent opacity={0.08} depthWrite={false} />
    </mesh>
  );
}

export default function ChristmasScene({ activeGiftId, onOpenGift, resetViewKey }) {
  const controlsRef = useRef();

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 6.2, 18.2], fov: 44, near: 0.2, far: 140 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      className="h-full w-full"
    >
      <color attach="background" args={['#0F172A']} />
      <fogExp2 attach="fog" args={['#181736', 0.0135]} />

      <ResponsiveCameraRig controlsRef={controlsRef} resetTrigger={resetViewKey} />

      <PastelNightSky />
      <AuroraVeil />

      {/* Self-contained Procedural Studio Environment for crisp PBR ornament & ice reflections */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="ring" intensity={1.8} color="#FDE68A" position={[0, 10, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[14, 14, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#FFD1DC" position={[-12, 4, 10]} scale={[10, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.1} color="#93C5FD" position={[12, 6, -10]} scale={[12, 8, 1]} target={[0, 0, 0]} />
      </Environment>

      {/* Moonlight + Warm Festive Key Lighting */}
      <hemisphereLight args={['#CBD5E1', '#312E81', 0.72]} />
      <directionalLight
        position={[11, 17, 12]}
        intensity={1.35}
        color="#E0E7FF"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={2}
        shadow-camera-far={45}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-12, 7, -9]} intensity={0.48} color="#FDA4AF" />

      {/* Spacious Winter Village & Central Tree */}
      <WinterIsland />
      <ChristmasTree />
      <MemoryGifts activeGiftId={activeGiftId} onOpenGift={onOpenGift} />
      <CharacterSystem />
      <Snowfall />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.055}
        rotateSpeed={0.75}
        zoomSpeed={0.85}
        minDistance={7.5}
        maxDistance={32}
        minPolarAngle={0.28}
        maxPolarAngle={Math.PI / 2 - 0.06}
        target={[0, 2.5, 0.6]}
      />

      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={0.9} intensity={0.72} radius={0.62} />
      </EffectComposer>
    </Canvas>
  );
}
