import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getWoodTexture } from '../../utils/proceduralTextures';

function VelvetBow({ position, rotation = [0, 0, 0], scale = 1, color = '#BE123C' }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[-0.1, 0.03, 0]} rotation={[0, 0, 0.35]} scale={[1.25, 0.72, 0.45]}>
        <torusGeometry args={[0.09, 0.038, 10, 18]} />
        <meshStandardMaterial color={color} roughness={0.62} metalness={0.05} />
      </mesh>
      <mesh position={[0.1, 0.03, 0]} rotation={[0, 0, -0.35]} scale={[1.25, 0.72, 0.45]}>
        <torusGeometry args={[0.09, 0.038, 10, 18]} />
        <meshStandardMaterial color={color} roughness={0.62} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.02, 0.015]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh position={[-0.055, -0.11, 0.01]} rotation={[0, 0, -0.22]}>
        <boxGeometry args={[0.045, 0.2, 0.018]} />
        <meshStandardMaterial color={color} roughness={0.65} />
      </mesh>
      <mesh position={[0.055, -0.11, 0.01]} rotation={[0, 0, 0.22]}>
        <boxGeometry args={[0.045, 0.2, 0.018]} />
        <meshStandardMaterial color={color} roughness={0.65} />
      </mesh>
    </group>
  );
}

function StarTopper() {
  const starRef = useRef();
  const haloRef = useRef();

  const starGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const outerR = 0.56;
    const innerR = 0.24;
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    geo.center();
    return geo;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (starRef.current) {
      starRef.current.rotation.y = Math.sin(t * 0.7) * 0.35 + t * 0.22;
    }
    if (haloRef.current) {
      const pulse = 1 + Math.sin(t * 2.4) * 0.12;
      haloRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group position={[0, 8.95, 0]}>
      <mesh ref={starRef} geometry={starGeo} castShadow>
        <meshStandardMaterial
          color="#FEF08A"
          emissive="#FBBF24"
          emissiveIntensity={2.2}
          roughness={0.18}
          metalness={0.85}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={haloRef}>
        <sphereGeometry args={[0.38, 16, 16]} />
        <meshBasicMaterial color="#FDE68A" transparent opacity={0.22} depthWrite={false} />
      </mesh>
      <pointLight color="#FBBF24" intensity={6.5} distance={10} decay={1.7} />
    </group>
  );
}

export default function ChristmasTree() {
  const barkTex = useMemo(() => getWoodTexture('#5C3A21', '#3B2313'), []);
  const needlesRef = useRef();
  const ledMeshRef = useRef();
  const pearlMeshRef = useRef();

  const { branches, needleTransforms, needleColors, snowCaps, ornaments, bows, ledData, pearlPositions, ribbonTubeGeo } =
    useMemo(() => {
      const tiers = 9;
      const branchList = [];
      const nMatrices = [];
      const nColors = [];
      const snowList = [];
      const ornamentList = [];
      const bowList = [];

      const dummy = new THREE.Object3D();
      const baseGreen = new THREE.Color('#0F3D24');
      const midGreen = new THREE.Color('#166534');
      const tipGreen = new THREE.Color('#4ADE80');
      const tempColor = new THREE.Color();

      for (let t = 0; t < tiers; t += 1) {
        const progress = t / (tiers - 1);
        const yBase = 1.45 + progress * 6.55;
        const maxLen = THREE.MathUtils.lerp(2.95, 0.58, Math.pow(progress, 0.88));
        const armCount = Math.max(5, Math.round(THREE.MathUtils.lerp(13, 5, progress)));

        for (let b = 0; b < armCount; b += 1) {
          const angle = (b / armCount) * Math.PI * 2 + t * 0.43;
          const length = maxLen * (0.9 + ((b * 17) % 10) * 0.02);
          const droop = THREE.MathUtils.lerp(0.28, 0.14, progress);

          branchList.push({
            yBase,
            angle,
            length,
            droop,
            thickness: THREE.MathUtils.lerp(0.085, 0.028, progress),
          });

          const clustersPerBranch = Math.round(THREE.MathUtils.lerp(34, 15, progress));
          for (let c = 0; c < clustersPerBranch; c += 1) {
            const distFrac = 0.12 + (c / clustersPerBranch) * 0.92;
            const rDist = distFrac * length;
            const yDrop = -Math.pow(distFrac, 1.35) * droop * 1.45;
            const spread = THREE.MathUtils.lerp(0.36, 0.14, progress);
            const sideOffset = (((c * 31 + b * 13) % 100) / 100 - 0.5) * spread * 2.3;
            const upOffset = (((c * 19 + t * 7) % 100) / 100 - 0.4) * 0.22;

            const px = Math.cos(angle) * rDist - Math.sin(angle) * sideOffset;
            const pz = Math.sin(angle) * rDist + Math.cos(angle) * sideOffset;
            const py = yBase + yDrop + upOffset;

            dummy.position.set(px, py, pz);
            dummy.rotation.set(
              Math.PI * 0.42 + (((c * 11) % 10) / 10 - 0.5) * 0.4,
              -angle + Math.PI / 2 + (((c * 23) % 10) / 10 - 0.5) * 0.6,
              (((c * 29) % 10) / 10 - 0.5) * 0.45
            );
            const s = THREE.MathUtils.lerp(0.34, 0.17, progress) * (0.85 + ((c * 7) % 5) * 0.08);
            dummy.scale.set(s * 1.05, s * 1.4, s * 0.85);
            dummy.updateMatrix();
            nMatrices.push(dummy.matrix.clone());

            tempColor.copy(baseGreen).lerp(midGreen, progress * 0.65 + distFrac * 0.35);
            if (distFrac > 0.72) {
              tempColor.lerp(tipGreen, (distFrac - 0.72) * 0.9);
            }
            nColors.push(tempColor.r, tempColor.g, tempColor.b);
          }

          if ((b + t) % 2 === 0 && t < tiers - 1) {
            const snowR = length * 0.74;
            snowList.push({
              position: [
                Math.cos(angle) * snowR,
                yBase - droop * 0.75 + 0.12,
                Math.sin(angle) * snowR,
              ],
              rotation: [0.24, -angle, 0],
              scale: [THREE.MathUtils.lerp(0.46, 0.2, progress), 0.075, THREE.MathUtils.lerp(0.34, 0.16, progress)],
            });
          }

          if (t < tiers - 1 && (b + t) % 2 === 0) {
            const orbR = length * 0.94;
            const palette = [
              { color: '#FFD1DC', metalness: 0.72, roughness: 0.16 },
              { color: '#E11D48', metalness: 0.82, roughness: 0.14 },
              { color: '#FDE68A', metalness: 0.9, roughness: 0.12 },
            ];
            const spec = palette[(t + b) % palette.length];
            ornamentList.push({
              position: [
                Math.cos(angle + 0.09) * orbR,
                yBase - droop * 1.15 - 0.08,
                Math.sin(angle + 0.09) * orbR,
              ],
              radius: THREE.MathUtils.lerp(0.14, 0.085, progress),
              ...spec,
            });
          }

          if ((t === 1 || t === 3 || t === 5) && b % 3 === 1) {
            const bowR = length * 0.96;
            bowList.push({
              position: [
                Math.cos(angle) * bowR,
                yBase - droop * 0.95 + 0.04,
                Math.sin(angle) * bowR,
              ],
              rotation: [0.1, -angle + Math.PI / 2, 0],
              scale: THREE.MathUtils.lerp(1.05, 0.72, progress),
              color: (t + b) % 2 === 0 ? '#BE123C' : '#F472B6',
            });
          }
        }
      }

      const leds = [];
      const ledCount = 150;
      for (let i = 0; i < ledCount; i += 1) {
        const u = i / (ledCount - 1);
        const y = 1.45 + u * 6.8;
        const r = THREE.MathUtils.lerp(2.92, 0.42, Math.pow(u, 0.86)) + 0.06;
        const theta = u * Math.PI * 12;
        leds.push({
          position: new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r),
          phase: i * 0.45,
          isPink: i % 5 === 0,
        });
      }

      const ribbonPts = [];
      const pearlPts = [];
      const turns = 4.6;
      const steps = 110;
      for (let i = 0; i <= steps; i += 1) {
        const u = i / steps;
        const y = 1.55 + u * 6.55;
        const r = THREE.MathUtils.lerp(2.96, 0.45, Math.pow(u, 0.86)) + 0.08;
        const theta = u * Math.PI * 2 * turns + 1.2;
        const pt = new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r);
        ribbonPts.push(pt);
        if (i % 2 === 0) {
          const pTheta = theta + Math.PI * 0.65;
          pearlPts.push(new THREE.Vector3(Math.cos(pTheta) * (r + 0.03), y - 0.1, Math.sin(pTheta) * (r + 0.03)));
        }
      }
      const curve = new THREE.CatmullRomCurve3(ribbonPts);
      const ribbonTubeGeo = new THREE.TubeGeometry(curve, 120, 0.042, 8, false);

      return {
        branches: branchList,
        needleTransforms: nMatrices,
        needleColors: new Float32Array(nColors),
        snowCaps: snowList,
        ornaments: ornamentList,
        bows: bowList,
        ledData: leds,
        pearlPositions: pearlPts,
        ribbonTubeGeo,
      };
    }, []);

  useLayoutEffect(() => {
    if (needlesRef.current) {
      needleTransforms.forEach((mat, i) => {
        needlesRef.current.setMatrixAt(i, mat);
        needlesRef.current.setColorAt(
          i,
          new THREE.Color(needleColors[i * 3], needleColors[i * 3 + 1], needleColors[i * 3 + 2])
        );
      });
      needlesRef.current.instanceMatrix.needsUpdate = true;
      if (needlesRef.current.instanceColor) {
        needlesRef.current.instanceColor.needsUpdate = true;
      }
    }

    if (pearlMeshRef.current) {
      const dummy = new THREE.Object3D();
      pearlPositions.forEach((p, i) => {
        dummy.position.copy(p);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        pearlMeshRef.current.setMatrixAt(i, dummy.matrix);
      });
      pearlMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [needleTransforms, needleColors, pearlPositions]);

  const ledDummy = useMemo(() => new THREE.Object3D(), []);
  const goldColor = useMemo(() => new THREE.Color('#FBBF24'), []);
  const pinkColor = useMemo(() => new THREE.Color('#FFD1DC'), []);
  const dimColor = useMemo(() => new THREE.Color('#78350F'), []);
  const workingColor = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }) => {
    if (!ledMeshRef.current) return;
    const t = clock.getElapsedTime();
    ledData.forEach((led, i) => {
      const wave = 0.5 + 0.5 * Math.sin(t * 2.8 + led.phase);
      const s = 0.78 + wave * 0.45;
      ledDummy.position.copy(led.position);
      ledDummy.scale.setScalar(s);
      ledDummy.updateMatrix();
      ledMeshRef.current.setMatrixAt(i, ledDummy.matrix);

      const base = led.isPink ? pinkColor : goldColor;
      workingColor.copy(dimColor).lerp(base, 0.35 + wave * 0.65).multiplyScalar(1.3 + wave * 1.4);
      ledMeshRef.current.setColorAt(i, workingColor);
    });
    ledMeshRef.current.instanceMatrix.needsUpdate = true;
    if (ledMeshRef.current.instanceColor) {
      ledMeshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Wooden Trunk */}
      <mesh position={[0, 4.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.44, 8.3, 14]} />
        <meshStandardMaterial map={barkTex} roughness={0.92} metalness={0.02} />
      </mesh>

      {/* Inner Foliage Core to prevent hollow gaps while preserving outer frond silhouette */}
      <mesh position={[0, 4.55, 0]} castShadow>
        <coneGeometry args={[2.15, 6.8, 14]} />
        <meshStandardMaterial color="#0D3620" roughness={0.9} />
      </mesh>

      {/* Root Snow Collar */}
      <mesh position={[0, 0.16, 0]} receiveShadow>
        <cylinderGeometry args={[0.92, 1.35, 0.36, 20]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.9} />
      </mesh>

      {/* Structural Branches */}
      {branches.map((br, idx) => (
        <group key={idx} position={[0, br.yBase, 0]} rotation={[0, br.angle, 0]}>
          <mesh position={[br.length * 0.46, -br.droop * 0.45, 0]} rotation={[0, 0, -Math.PI / 2 - br.droop * 0.38]}>
            <cylinderGeometry args={[br.thickness * 0.35, br.thickness, br.length, 6]} />
            <meshStandardMaterial color="#4A2E16" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Instanced Pine Needle Clusters */}
      <instancedMesh
        ref={needlesRef}
        args={[null, null, needleTransforms.length]}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[0.52, 0.92, 6]} />
        <meshStandardMaterial roughness={0.78} metalness={0.04} />
      </instancedMesh>

      {/* Soft Snow Caps on Branches */}
      {snowCaps.map((cap, idx) => (
        <mesh key={idx} position={cap.position} rotation={cap.rotation} scale={cap.scale} receiveShadow>
          <sphereGeometry args={[0.7, 10, 8]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.85} metalness={0.02} />
        </mesh>
      ))}

      {/* Velvet Ribbon Garland */}
      <mesh geometry={ribbonTubeGeo}>
        <meshStandardMaterial color="#E11D48" roughness={0.48} metalness={0.18} />
      </mesh>

      {/* Pearl Garland */}
      <instancedMesh ref={pearlMeshRef} args={[null, null, pearlPositions.length]}>
        <sphereGeometry args={[0.055, 10, 10]} />
        <meshStandardMaterial color="#FFF1F2" roughness={0.2} metalness={0.5} />
      </instancedMesh>

      {/* Metallic Baubles */}
      {ornaments.map((orb, idx) => (
        <group key={idx} position={orb.position}>
          <mesh castShadow>
            <sphereGeometry args={[orb.radius, 18, 18]} />
            <meshPhysicalMaterial
              color={orb.color}
              metalness={orb.metalness}
              roughness={orb.roughness}
              clearcoat={0.9}
              clearcoatRoughness={0.1}
            />
          </mesh>
          <mesh position={[0, orb.radius + 0.015, 0]}>
            <cylinderGeometry args={[0.022, 0.026, 0.035, 8]} />
            <meshStandardMaterial color="#FDE68A" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* 3D Velvet Bows */}
      {bows.map((bow, idx) => (
        <VelvetBow
          key={idx}
          position={bow.position}
          rotation={bow.rotation}
          scale={bow.scale}
          color={bow.color}
        />
      ))}

      {/* Twinkling Fairy LEDs */}
      <instancedMesh ref={ledMeshRef} args={[null, null, ledData.length]}>
        <sphereGeometry args={[0.062, 8, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* Warm Tree Ambient Glow */}
      <pointLight position={[0, 4.3, 0]} color="#FBBF24" intensity={5.2} distance={13} decay={1.6} />
      <pointLight position={[0, 2.1, 1.8]} color="#FFD1DC" intensity={2.4} distance={9} decay={1.8} />

      <StarTopper />
    </group>
  );
}
