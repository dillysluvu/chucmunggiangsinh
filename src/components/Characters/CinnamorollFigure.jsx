import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  KnitScarf,
  SoftBlushCheeks,
  SoulfulEyes,
} from './SharedCharacterParts';
import { getKnitBumpTexture } from '../../utils/proceduralTextures';

function CinnamorollSantaHat() {
  const knitBump = useMemo(() => getKnitBumpTexture(), []);
  return (
    <group position={[0, 0.35, -0.02]} rotation={[0.06, 0, -0.14]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.21, 0.065, 10, 24]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.2, 0]} castShadow>
        <coneGeometry args={[0.21, 0.42, 16]} />
        <meshStandardMaterial color="#E11D48" bumpMap={knitBump} bumpScale={0.015} roughness={0.88} />
      </mesh>
      <mesh position={[0.09, 0.41, -0.03]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.95} />
      </mesh>
    </group>
  );
}

export default function CinnamorollFigure({
  variant = 'flyer',
  isHappy = false,
  blinkOffset = 0,
  earFlapSpeed = 4.2,
}) {
  const breathRef = useRef();
  const headRef = useRef();
  const leftEarRef = useRef();
  const rightEarRef = useRef();

  const hatAndScarf = useMemo(() => {
    if (variant === 'flyer') {
      return { scarf: '#FDE68A', accent: '#E11D48', santaHat: true, prop: 'star' };
    }
    if (variant === 'courier') {
      return { scarf: '#E11D48', accent: '#FFFFFF', santaHat: true, prop: 'gift' };
    }
    return { scarf: '#FDA4AF', accent: '#FFFFFF', santaHat: false, prop: 'none' };
  }, [variant]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (breathRef.current) {
      const b = 1 + Math.sin(t * 2.5 + blinkOffset) * 0.02;
      breathRef.current.scale.set(1 + (1 - b) * 0.3, b, 1 + (1 - b) * 0.3);
    }
    if (headRef.current) {
      headRef.current.rotation.z = Math.sin(t * 1.6 + blinkOffset) * 0.07;
    }
    const flap = Math.sin(t * earFlapSpeed + blinkOffset) * 0.36;
    if (leftEarRef.current) {
      leftEarRef.current.rotation.z = 0.42 + flap;
      leftEarRef.current.rotation.x = Math.cos(t * earFlapSpeed + blinkOffset) * 0.14;
    }
    if (rightEarRef.current) {
      rightEarRef.current.rotation.z = -0.42 - flap;
      rightEarRef.current.rotation.x = Math.cos(t * earFlapSpeed + blinkOffset) * 0.14;
    }
  });

  return (
    <group ref={breathRef}>
      {/* Full Chubby Rounded Legs & Feet */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.13, 0.22, 0.01]}>
          <mesh position={[0, -0.05, 0]} castShadow>
            <capsuleGeometry args={[0.088, 0.1, 8, 12]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.3} clearcoat={0.28} />
          </mesh>
          <mesh position={[0, -0.14, 0.05]} scale={[1.05, 0.72, 1.25]} castShadow>
            <sphereGeometry args={[0.09, 14, 14]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.3} clearcoat={0.28} />
          </mesh>
        </group>
      ))}

      {/* Chubby White Body */}
      <mesh position={[0, 0.38, 0]} scale={[1.05, 0.98, 0.96]} castShadow>
        <sphereGeometry args={[0.255, 22, 18]} />
        <meshPhysicalMaterial color="#FFFFFF" roughness={0.3} clearcoat={0.3} />
      </mesh>

      {/* Cinnamon Roll Curled Tail at Back */}
      <group position={[0, 0.34, -0.25]} rotation={[0.25, Math.PI / 2, 0]}>
        <mesh>
          <torusGeometry args={[0.09, 0.052, 10, 18, Math.PI * 1.65]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.3} clearcoat={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <sphereGeometry args={[0.058, 10, 10]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.3} />
        </mesh>
      </group>

      {/* Seamless Chubby Arms */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.23, 0.44, 0.04]} rotation={[0.25, 0, -side * 0.58]}>
          <mesh>
            <sphereGeometry args={[0.082, 12, 12]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.1, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.12, 8, 12]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.3} clearcoat={0.28} />
          </mesh>
        </group>
      ))}

      {/* Held Props */}
      {hatAndScarf.prop === 'star' && (
        <mesh position={[0, 0.38, 0.29]}>
          <octahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial color="#FEF08A" emissive="#FBBF24" emissiveIntensity={1.2} roughness={0.2} />
        </mesh>
      )}
      {hatAndScarf.prop === 'gift' && (
        <group position={[0, 0.36, 0.28]}>
          <mesh castShadow>
            <boxGeometry args={[0.22, 0.2, 0.22]} />
            <meshStandardMaterial color="#FFD1DC" roughness={0.45} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.23, 0.045, 0.23]} />
            <meshStandardMaterial color="#E11D48" roughness={0.4} />
          </mesh>
        </group>
      )}

      {/* Pastel Scarf hiding Neck Seam */}
      <KnitScarf y={0.55} color={hatAndScarf.scarf} accentColor={hatAndScarf.accent} />

      {/* Head Group */}
      <group ref={headRef} position={[0, 0.87, 0]}>
        <mesh position={[0, -0.25, 0]}>
          <sphereGeometry args={[0.18, 12, 12]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.3} />
        </mesh>

        {/* Cloud-soft Round Cinnamoroll Head */}
        <mesh scale={[1.22, 0.94, 1.0]} castShadow receiveShadow>
          <sphereGeometry args={[0.41, 28, 24]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.28} clearcoat={0.32} clearcoatRoughness={0.22} />
        </mesh>

        {/* Long Thick Curved Drooping Ears (Left & Right) */}
        <group ref={leftEarRef} position={[-0.36, 0.12, -0.02]}>
          <mesh position={[-0.08, -0.04, 0]}>
            <sphereGeometry args={[0.12, 12, 12]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.28} />
          </mesh>
          <mesh position={[-0.24, -0.18, 0.02]} rotation={[0, 0, -0.78]} scale={[0.85, 1.35, 0.72]} castShadow>
            <capsuleGeometry args={[0.125, 0.38, 10, 16]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.28} clearcoat={0.28} />
          </mesh>
          <mesh position={[-0.4, -0.34, 0.04]} scale={[1.15, 0.85, 0.72]} castShadow>
            <sphereGeometry args={[0.13, 14, 14]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.28} clearcoat={0.28} />
          </mesh>
        </group>

        <group ref={rightEarRef} position={[0.36, 0.12, -0.02]}>
          <mesh position={[0.08, -0.04, 0]}>
            <sphereGeometry args={[0.12, 12, 12]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.28} />
          </mesh>
          <mesh position={[0.24, -0.18, 0.02]} rotation={[0, 0, 0.78]} scale={[0.85, 1.35, 0.72]} castShadow>
            <capsuleGeometry args={[0.125, 0.38, 10, 16]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.28} clearcoat={0.28} />
          </mesh>
          <mesh position={[0.4, -0.34, 0.04]} scale={[1.15, 0.85, 0.72]} castShadow>
            <sphereGeometry args={[0.13, 14, 14]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.28} clearcoat={0.28} />
          </mesh>
        </group>

        {hatAndScarf.santaHat && <CinnamorollSantaHat />}

        {/* Sky-Blue Glossy Eyes with 2 Catchlights + Blink + Happy ^ ^ */}
        <SoulfulEyes
          eyeColor="#38BDF8"
          eyeRadiusX={0.055}
          eyeRadiusY={0.072}
          spacing={0.185}
          posY={0.0}
          posZ={0.39}
          isHappy={isHappy}
          blinkOffset={blinkOffset}
        />

        {/* Soft Pastel Pink Blush Cheeks */}
        <SoftBlushCheeks spacing={0.295} posY={-0.085} posZ={0.365} color="#FBCFE8" />

        {/* Cute 'w' Mouth */}
        <group position={[0, -0.075, 0.405]}>
          <mesh position={[-0.024, 0, 0]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.024, 0.008, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#334155" roughness={0.4} />
          </mesh>
          <mesh position={[0.024, 0, 0]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.024, 0.008, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#334155" roughness={0.4} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
