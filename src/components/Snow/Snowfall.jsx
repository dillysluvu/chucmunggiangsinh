import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

function SnowLayer({ count, minSize, maxSize, speedBase, spreadRadius, opacity }) {
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (Math.random() - 0.5) * spreadRadius * 2,
        y: Math.random() * 19 + 0.5,
        z: (Math.random() - 0.5) * spreadRadius * 2,
        speed: speedBase + Math.random() * 0.85,
        swayAmp: 0.25 + Math.random() * 0.55,
        swayFreq: 0.4 + Math.random() * 0.8,
        phase: i * 0.37,
        size: THREE.MathUtils.lerp(minSize, maxSize, Math.random()),
      })),
    [count, minSize, maxSize, speedBase, spreadRadius]
  );

  useFrame(({ clock }, delta) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    for (let i = 0; i < count; i += 1) {
      const f = flakes[i];
      f.y -= f.speed * dt;
      if (f.y < 0.05) {
        f.y = 19.5;
        f.x = (Math.random() - 0.5) * spreadRadius * 2;
        f.z = (Math.random() - 0.5) * spreadRadius * 2;
      }

      const px = f.x + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp;
      const pz = f.z + Math.cos(t * f.swayFreq * 0.85 + f.phase) * f.swayAmp;

      dummy.position.set(px, f.y, pz);
      dummy.scale.setScalar(f.size);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#FFFFFF" transparent opacity={opacity} depthWrite={false} />
    </instancedMesh>
  );
}

export default function Snowfall() {
  return (
    <group>
      {/* Distant fine snow veil */}
      <SnowLayer count={380} minSize={0.028} maxSize={0.052} speedBase={0.85} spreadRadius={24} opacity={0.58} />
      {/* Mid-ground soft flakes */}
      <SnowLayer count={260} minSize={0.055} maxSize={0.088} speedBase={1.25} spreadRadius={18} opacity={0.82} />
      {/* Foreground larger bokeh-like flakes */}
      <SnowLayer count={110} minSize={0.085} maxSize={0.13} speedBase={1.65} spreadRadius={14} opacity={0.92} />
    </group>
  );
}
