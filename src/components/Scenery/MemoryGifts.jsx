import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { CONFIG } from '../../config';
import { audioEngine } from '../../utils/audioEngine';

function GiftBox({ gift, position, dimensions, rotationY = 0, isActive, onOpen }) {
  const [w, h, d] = dimensions;
  const groupRef = useRef();
  const lidRef = useRef();
  const ringRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      const targetScale = hovered ? 1.07 : 1;
      groupRef.current.scale.lerp({ x: targetScale, y: targetScale, z: targetScale }, 0.14);
    }
    if (lidRef.current) {
      if (isActive) {
        lidRef.current.position.y = h * 0.5 + 0.34;
        lidRef.current.rotation.x = -0.62;
        lidRef.current.position.z = -d * 0.25;
      } else {
        const wobble = hovered ? Math.sin(t * 14) * 0.06 : Math.sin(t * 2.5 + position[0]) * 0.015;
        lidRef.current.position.y = h * 0.5 + 0.04;
        lidRef.current.rotation.x = 0;
        lidRef.current.rotation.z = wobble;
        lidRef.current.position.z = 0;
      }
    }
    if (ringRef.current) {
      const pulse = 0.92 + Math.sin(t * 3 + position[0]) * 0.1;
      ringRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        audioEngine.playSparkleChime(1.25);
        onOpen(gift);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Subtle Suggestion Halo on Snow */}
      <mesh ref={ringRef} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[Math.max(w, d) * 0.68, Math.max(w, d) * 0.84, 32]} />
        <meshBasicMaterial color="#FDE68A" transparent opacity={hovered ? 0.85 : 0.45} depthWrite={false} />
      </mesh>

      {/* Gift Base */}
      <mesh position={[0, h * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshPhysicalMaterial color={gift.boxColor} roughness={0.35} clearcoat={0.25} />
      </mesh>

      {/* Crossed Vertical Ribbons */}
      <mesh position={[0, h * 0.5, 0]}>
        <boxGeometry args={[w * 0.18, h + 0.012, d + 0.022]} />
        <meshStandardMaterial color={gift.ribbonColor} roughness={0.32} metalness={0.18} />
      </mesh>
      <mesh position={[0, h * 0.5, 0]}>
        <boxGeometry args={[w + 0.022, h + 0.012, d * 0.18]} />
        <meshStandardMaterial color={gift.ribbonColor} roughness={0.32} metalness={0.18} />
      </mesh>

      {/* Lid + Top Bow */}
      <group ref={lidRef} position={[0, h * 0.5 + 0.04, 0]}>
        <mesh position={[0, h * 0.5, 0]} castShadow>
          <boxGeometry args={[w + 0.09, 0.14, d + 0.09]} />
          <meshPhysicalMaterial color={gift.boxColor} roughness={0.32} clearcoat={0.3} />
        </mesh>
        <mesh position={[0, h * 0.5 + 0.01, 0]}>
          <boxGeometry args={[w * 0.19, 0.15, d + 0.11]} />
          <meshStandardMaterial color={gift.ribbonColor} roughness={0.32} metalness={0.18} />
        </mesh>
        <mesh position={[0, h * 0.5 + 0.01, 0]}>
          <boxGeometry args={[w + 0.11, 0.15, d * 0.19]} />
          <meshStandardMaterial color={gift.ribbonColor} roughness={0.32} metalness={0.18} />
        </mesh>
        {/* Sculpted Bow Loops */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 0.16, h * 0.5 + 0.14, 0]}
            rotation={[0, 0, -side * 0.45]}
            scale={[1.2, 0.75, 0.6]}
          >
            <torusGeometry args={[0.11, 0.042, 10, 18]} />
            <meshStandardMaterial color={gift.ribbonColor} roughness={0.35} />
          </mesh>
        ))}
        <mesh position={[0, h * 0.5 + 0.13, 0]}>
          <sphereGeometry args={[0.068, 12, 12]} />
          <meshStandardMaterial color={gift.ribbonColor} roughness={0.35} />
        </mesh>
      </group>

      {hovered && (
        <Html position={[0, h + 0.55, 0]} center distanceFactor={10}>
          <div className="pointer-events-none whitespace-nowrap rounded-full border border-pink-200/70 bg-slate-900/80 px-3 py-1 text-xs font-semibold text-pink-100 shadow-lg backdrop-blur-md">
            🎁 {gift.label}
          </div>
        </Html>
      )}
    </group>
  );
}

export default function MemoryGifts({ activeGiftId, onOpenGift }) {
  const layout = [
    { pos: [-1.95, 0.02, 3.65], dim: [0.95, 0.78, 0.95], rotY: 0.28 },
    { pos: [0.0, 0.02, 4.4], dim: [0.92, 1.05, 0.92], rotY: -0.06 },
    { pos: [1.95, 0.02, 3.65], dim: [1.1, 0.68, 0.88], rotY: -0.32 },
  ];

  return (
    <group>
      {CONFIG.gifts.map((gift, idx) => {
        const spec = layout[idx] || layout[0];
        return (
          <GiftBox
            key={gift.id}
            gift={gift}
            position={spec.pos}
            dimensions={spec.dim}
            rotationY={spec.rotY}
            isActive={activeGiftId === gift.id}
            onOpen={onOpenGift}
          />
        );
      })}
    </group>
  );
}
