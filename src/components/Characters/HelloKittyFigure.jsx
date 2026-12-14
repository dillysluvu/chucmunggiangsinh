import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  KnitScarf,
  SoftBlushCheeks,
  SoulfulEyes,
} from './SharedCharacterParts';
import { getKnitBumpTexture } from '../../utils/proceduralTextures';

function KittyBow({ position = [-0.26, 0.37, 0.2], color = '#F472B6' }) {
  return (
    <group position={position} rotation={[0.12, -0.3, 0.36]}>
      <mesh position={[-0.1, 0, 0]} scale={[1.15, 0.9, 0.72]}>
        <sphereGeometry args={[0.095, 16, 14]} />
        <meshPhysicalMaterial color={color} roughness={0.38} clearcoat={0.25} />
      </mesh>
      <mesh position={[0.1, 0, 0]} scale={[1.15, 0.9, 0.72]}>
        <sphereGeometry args={[0.095, 16, 14]} />
        <meshPhysicalMaterial color={color} roughness={0.38} clearcoat={0.25} />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <sphereGeometry args={[0.056, 14, 14]} />
        <meshPhysicalMaterial color={color} roughness={0.32} clearcoat={0.35} />
      </mesh>
    </group>
  );
}

function KittySantaHat({ bowColor }) {
  const knitBump = useMemo(() => getKnitBumpTexture(), []);
  return (
    <group position={[0.06, 0.36, -0.02]} rotation={[0.08, 0, -0.22]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.23, 0.07, 12, 24]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow>
        <coneGeometry args={[0.24, 0.46, 18]} />
        <meshStandardMaterial color="#BE123C" bumpMap={knitBump} bumpScale={0.015} roughness={0.88} />
      </mesh>
      <mesh position={[0.12, 0.44, -0.03]}>
        <sphereGeometry args={[0.085, 12, 12]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.95} />
      </mesh>
      <KittyBow position={[-0.22, -0.06, 0.18]} color={bowColor} />
    </group>
  );
}

export default function HelloKittyFigure({
  variant = 'skater',
  isHappy = false,
  blinkOffset = 0,
  wavePhase = 0,
  throwPhase = 0,
  isSkating = false,
}) {
  const knitBump = useMemo(() => getKnitBumpTexture(), []);
  const breathRef = useRef();
  const headRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();

  const outfit = useMemo(() => {
    switch (variant) {
      case 'santa':
        return {
          bodyColor: '#BE123C',
          trimColor: '#FFFFFF',
          bowColor: '#F43F5E',
          scarfColor: '#FFFFFF',
          hasSantaHat: true,
          hasOveralls: false,
          hasEarmuffs: false,
          prop: 'snowball',
        };
      case 'overalls':
        return {
          bodyColor: '#2563EB',
          shirtColor: '#FDE047',
          trimColor: '#FFFFFF',
          bowColor: '#E11D48',
          scarfColor: '#FDA4AF',
          hasSantaHat: false,
          hasOveralls: true,
          hasEarmuffs: false,
          prop: 'snowball',
        };
      case 'greeter':
        return {
          bodyColor: '#FB7185',
          trimColor: '#FFF1F2',
          bowColor: '#F472B6',
          scarfColor: '#FDE68A',
          hasSantaHat: false,
          hasOveralls: false,
          hasEarmuffs: true,
          prop: 'miniGift',
        };
      case 'skater':
      default:
        return {
          bodyColor: '#FDA4AF',
          trimColor: '#FFFFFF',
          bowColor: '#F472B6',
          scarfColor: '#FFFFFF',
          hasSantaHat: false,
          hasOveralls: false,
          hasEarmuffs: false,
          prop: 'heartWand',
        };
    }
  }, [variant]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (breathRef.current) {
      const b = 1 + Math.sin(t * 2.4 + blinkOffset) * 0.018;
      breathRef.current.scale.set(1 + (1 - b) * 0.3, b, 1 + (1 - b) * 0.3);
    }
    if (headRef.current) {
      headRef.current.rotation.z = Math.sin(t * 1.4 + blinkOffset) * 0.06;
      headRef.current.rotation.x = Math.sin(t * 1.8 + blinkOffset) * 0.035;
    }
    if (rightArmRef.current) {
      if (variant === 'greeter') {
        rightArmRef.current.rotation.z = -1.15 + Math.sin(t * 5.2 + wavePhase) * 0.32;
      } else if (throwPhase !== 0) {
        rightArmRef.current.rotation.x = -0.7 + Math.sin(t * 3.1 + throwPhase) * 0.65;
      } else if (isSkating) {
        rightArmRef.current.rotation.z = -0.85 + Math.sin(t * 2.2) * 0.15;
      }
    }
    if (leftArmRef.current && isSkating) {
      leftArmRef.current.rotation.z = 0.85 + Math.cos(t * 2.2) * 0.15;
    }
    if (leftLegRef.current && rightLegRef.current) {
      if (isSkating) {
        leftLegRef.current.rotation.x = Math.sin(t * 2.8) * 0.18;
        rightLegRef.current.rotation.x = -0.35 + Math.cos(t * 2.8) * 0.18;
      } else {
        leftLegRef.current.rotation.x = 0;
        rightLegRef.current.rotation.x = 0;
      }
    }
  });

  return (
    <group ref={breathRef}>
      {/* Legs + Full Rounded Feet (tucked seamlessly into body base) */}
      <group ref={leftLegRef} position={[-0.145, 0.22, 0]}>
        <mesh position={[0, -0.05, 0]} castShadow>
          <capsuleGeometry args={[0.092, 0.11, 8, 14]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.34} clearcoat={0.28} />
        </mesh>
        <mesh position={[0, -0.15, 0.05]} scale={[1.05, 0.72, 1.32]} castShadow>
          <sphereGeometry args={[0.098, 14, 14]} />
          <meshPhysicalMaterial color={isSkating ? '#FBCFE8' : '#FFFFFF'} roughness={0.34} clearcoat={0.3} />
        </mesh>
        {isSkating && (
          <mesh position={[0, -0.215, 0.06]}>
            <boxGeometry args={[0.022, 0.038, 0.24]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.12} />
          </mesh>
        )}
      </group>

      <group ref={rightLegRef} position={[0.145, 0.22, 0]}>
        <mesh position={[0, -0.05, 0]} castShadow>
          <capsuleGeometry args={[0.092, 0.11, 8, 14]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.34} clearcoat={0.28} />
        </mesh>
        <mesh position={[0, -0.15, 0.05]} scale={[1.05, 0.72, 1.32]} castShadow>
          <sphereGeometry args={[0.098, 14, 14]} />
          <meshPhysicalMaterial color={isSkating ? '#FBCFE8' : '#FFFFFF'} roughness={0.34} clearcoat={0.3} />
        </mesh>
        {isSkating && (
          <mesh position={[0, -0.215, 0.06]}>
            <boxGeometry args={[0.022, 0.038, 0.24]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.12} />
          </mesh>
        )}
      </group>

      {/* Seamless Lower Torso / Dress / Overalls */}
      <group position={[0, 0.36, 0]}>
        {outfit.hasOveralls ? (
          <>
            <mesh position={[0, 0.08, 0]} scale={[1.06, 1.0, 0.96]} castShadow>
              <sphereGeometry args={[0.255, 20, 18]} />
              <meshStandardMaterial color={outfit.shirtColor} bumpMap={knitBump} bumpScale={0.014} roughness={0.86} />
            </mesh>
            <mesh position={[0, -0.04, 0]} scale={[1.08, 0.9, 0.98]} castShadow>
              <cylinderGeometry args={[0.245, 0.275, 0.26, 20]} />
              <meshStandardMaterial color={outfit.bodyColor} roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.08, 0.14]}>
              <boxGeometry args={[0.22, 0.17, 0.22]} />
              <meshStandardMaterial color={outfit.bodyColor} roughness={0.78} />
            </mesh>
            {/* Gold Overall Buttons */}
            {[-0.075, 0.075].map((bx, i) => (
              <mesh key={i} position={[bx, 0.12, 0.255]}>
                <sphereGeometry args={[0.024, 10, 10]} />
                <meshStandardMaterial color="#FBBF24" metalness={0.8} roughness={0.2} />
              </mesh>
            ))}
          </>
        ) : (
          <>
            <mesh position={[0, 0.04, 0]} castShadow>
              <cylinderGeometry args={[0.22, 0.33, 0.38, 22]} />
              <meshStandardMaterial color={outfit.bodyColor} bumpMap={knitBump} bumpScale={0.014} roughness={0.85} />
            </mesh>
            {/* Fluffy Dress Hem Trim */}
            <mesh position={[0, -0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.315, 0.055, 10, 26]} />
              <meshStandardMaterial color={outfit.trimColor} roughness={0.95} />
            </mesh>
          </>
        )}
      </group>

      {/* Hidden Shoulder Joint Spheres + Seamless Arms */}
      <group ref={leftArmRef} position={[-0.24, 0.48, 0]} rotation={[0, 0, 0.48]}>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial color={outfit.hasOveralls ? outfit.shirtColor : outfit.bodyColor} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.1, 0]} castShadow>
          <capsuleGeometry args={[0.076, 0.14, 8, 12]} />
          <meshStandardMaterial color={outfit.hasOveralls ? outfit.shirtColor : outfit.bodyColor} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.21, 0]}>
          <sphereGeometry args={[0.078, 12, 12]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.34} clearcoat={0.28} />
        </mesh>
        {outfit.prop === 'miniGift' && (
          <group position={[0.04, -0.22, 0.14]}>
            <mesh castShadow>
              <boxGeometry args={[0.2, 0.18, 0.2]} />
              <meshStandardMaterial color="#FDE68A" roughness={0.45} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.21, 0.04, 0.21]} />
              <meshStandardMaterial color="#E11D48" roughness={0.4} />
            </mesh>
          </group>
        )}
      </group>

      <group ref={rightArmRef} position={[0.24, 0.48, 0]} rotation={[0, 0, -0.48]}>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial color={outfit.hasOveralls ? outfit.shirtColor : outfit.bodyColor} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.1, 0]} castShadow>
          <capsuleGeometry args={[0.076, 0.14, 8, 12]} />
          <meshStandardMaterial color={outfit.hasOveralls ? outfit.shirtColor : outfit.bodyColor} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.21, 0]}>
          <sphereGeometry args={[0.078, 12, 12]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.34} clearcoat={0.28} />
        </mesh>
        {outfit.prop === 'heartWand' && (
          <group position={[0.04, -0.24, 0.1]} rotation={[0.45, 0, -0.2]}>
            <mesh position={[0, 0.16, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.42, 8]} />
              <meshStandardMaterial color="#FDE68A" metalness={0.75} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.4, 0]}>
              <sphereGeometry args={[0.075, 12, 12]} />
              <meshStandardMaterial color="#FB7185" emissive="#F43F5E" emissiveIntensity={0.75} roughness={0.2} />
            </mesh>
          </group>
        )}
      </group>

      {/* Cozy Knit Scarf hiding Neck Joint */}
      <KnitScarf y={0.56} color={outfit.scarfColor} accentColor={outfit.bowColor} />

      {/* Head Group (overlaps deeply with neck ball joint) */}
      <group ref={headRef} position={[0, 0.9, 0]}>
        <mesh position={[0, -0.28, 0]}>
          <sphereGeometry args={[0.18, 12, 12]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.34} clearcoat={0.3} />
        </mesh>

        {/* Signature Hello Kitty Wide Rounded Oval Head */}
        <mesh scale={[1.22, 0.96, 1.0]} castShadow receiveShadow>
          <sphereGeometry args={[0.42, 28, 24]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.32} clearcoat={0.32} clearcoatRoughness={0.24} />
        </mesh>

        {/* Left & Right Cat Ears (tucked seamlessly into skull) */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 0.31, 0.31, -0.02]}
            rotation={[0, 0, -side * 0.42]}
            scale={[0.92, 1.08, 0.78]}
            castShadow
          >
            <coneGeometry args={[0.155, 0.28, 16]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.32} clearcoat={0.3} />
          </mesh>
        ))}

        {/* Bow or Santa Hat + Bow */}
        {outfit.hasSantaHat ? (
          <KittySantaHat bowColor={outfit.bowColor} />
        ) : (
          <KittyBow position={[-0.25, 0.33, 0.21]} color={outfit.bowColor} />
        )}

        {/* Earmuffs if Greeter */}
        {outfit.hasEarmuffs && (
          <group>
            <mesh position={[0, 0.08, -0.02]} rotation={[0, 0, 0]}>
              <torusGeometry args={[0.5, 0.032, 10, 28, Math.PI]} />
              <meshStandardMaterial color="#F472B6" roughness={0.85} />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * 0.5, 0.02, 0]} scale={[0.65, 1, 1]}>
                <sphereGeometry args={[0.13, 14, 14]} />
                <meshStandardMaterial color="#FBCFE8" roughness={0.95} />
              </mesh>
            ))}
          </group>
        )}

        {/* Soulful Eyes with 2 Catchlights + Blink + Happy ^ ^ */}
        <SoulfulEyes
          eyeColor="#111827"
          eyeRadiusX={0.046}
          eyeRadiusY={0.066}
          spacing={0.205}
          posY={-0.01}
          posZ={0.395}
          isHappy={isHappy}
          blinkOffset={blinkOffset}
        />

        {/* Golden Oval Nose */}
        <mesh position={[0, -0.065, 0.425]} scale={[1.38, 0.92, 0.75]}>
          <sphereGeometry args={[0.036, 14, 12]} />
          <meshPhysicalMaterial color="#FBBF24" roughness={0.22} clearcoat={0.5} />
        </mesh>

        {/* Soft Blush Cheeks */}
        <SoftBlushCheeks spacing={0.325} posY={-0.1} posZ={0.37} color="#FDA4AF" />

        {/* 3 Crisp Whiskers Per Cheek */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.38, -0.04, 0.26]} rotation={[0, side * 0.45, 0]}>
            {[-0.065, 0, 0.065].map((wy, wIdx) => (
              <mesh
                key={wIdx}
                position={[side * 0.04, wy, 0]}
                rotation={[0, 0, side * (0.14 - wIdx * 0.14)]}
              >
                <capsuleGeometry args={[0.009, 0.13, 4, 6]} />
                <meshStandardMaterial color="#1E293B" roughness={0.4} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}
