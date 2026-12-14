import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import HelloKittyFigure from './HelloKittyFigure';
import CinnamorollFigure from './CinnamorollFigure';
import {
  HeartBurst,
  OptionalGlbWrapper,
  SpeechBubble,
} from './SharedCharacterParts';
import { CONFIG, formatPersonalText } from '../../config';
import { audioEngine } from '../../utils/audioEngine';

function InteractiveCharacter({
  id,
  species,
  quotes,
  initialPos,
  baseRotationY = 0,
  scale = 1,
  bubbleHeight = 1.68,
  motionFn,
  children,
}) {
  const rootRef = useRef();
  const squashRef = useRef();
  const [happyUntil, setHappyUntil] = useState(0);
  const [quote, setQuote] = useState('');
  const [burstKey, setBurstKey] = useState(0);
  const tapTimeRef = useRef(-10);

  const isHappyExternal = happyUntil > Date.now();

  const handleTap = (e) => {
    e.stopPropagation();
    const list = quotes && quotes.length ? quotes : ['Giáng sinh vui vẻ!'];
    const picked = list[Math.floor(Math.random() * list.length)];
    setQuote(formatPersonalText(picked));
    setHappyUntil(Date.now() + 3200);
    setBurstKey((k) => k + 1);
    tapTimeRef.current = performance.now();
    audioEngine.playSparkleChime(species === 'cinnamoroll' ? 1.18 : 1.0);
  };

  useFrame(({ camera, clock }) => {
    if (!rootRef.current || !squashRef.current) return;
    const t = clock.getElapsedTime();
    const elapsedTap = (performance.now() - tapTimeRef.current) / 1000;
    const reacting = elapsedTap < 3.2;

    if (motionFn) {
      motionFn(rootRef.current, t, reacting);
    } else {
      rootRef.current.position.set(...initialPos);
      rootRef.current.rotation.y = baseRotationY;
    }

    if (reacting) {
      const lookPos = new THREE.Vector3(camera.position.x, rootRef.current.position.y, camera.position.z);
      const dummy = new THREE.Object3D();
      dummy.position.copy(rootRef.current.position);
      dummy.lookAt(lookPos);
      rootRef.current.quaternion.slerp(dummy.quaternion, 0.14);

      if (elapsedTap < 0.75) {
        const jumpU = elapsedTap / 0.75;
        const hop = Math.sin(jumpU * Math.PI) * 0.58;
        const squash = 1 + Math.sin(jumpU * Math.PI * 2) * 0.16;
        squashRef.current.position.y = hop;
        squashRef.current.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
      } else {
        squashRef.current.position.y = 0;
        squashRef.current.scale.set(1, 1, 1);
      }
    } else {
      squashRef.current.position.y = 0;
      squashRef.current.scale.set(1, 1, 1);
    }
  });

  return (
    <group
      ref={rootRef}
      name={id}
      position={initialPos}
      scale={scale}
      onClick={handleTap}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <group ref={squashRef}>
        {typeof children === 'function' ? children(isHappyExternal) : children}
      </group>
      <HeartBurst activeKey={burstKey} />
      <SpeechBubble text={quote} visible={isHappyExternal} height={bubbleHeight} />
    </group>
  );
}

function SkaterSparkles() {
  const meshRef = useRef();
  const count = 24;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pondCenter = useMemo(() => new THREE.Vector3(-6.8, 0.08, 2.2), []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < count; i += 1) {
      const lag = i * 0.065;
      const u = (t - lag) * 0.85;
      const x = pondCenter.x + Math.sin(u) * 2.15;
      const z = pondCenter.z + Math.sin(u * 2) * 1.15;
      const age = (i / count);
      dummy.position.set(x, 0.08 + age * 0.16, z);
      dummy.scale.setScalar((1 - age) * 0.055);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <octahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color="#FDE68A" toneMapped={false} />
    </instancedMesh>
  );
}

function SnowballFightProp() {
  const ballRef = useRef();
  const puffRefs = useRef([]);

  const posA = useMemo(() => new THREE.Vector3(4.5, 0.72, 4.2), []);
  const posB = useMemo(() => new THREE.Vector3(7.2, 0.72, 6.8), []);

  useFrame(({ clock }) => {
    if (!ballRef.current) return;
    const cycle = (clock.getElapsedTime() * 0.55) % 2;
    const aToB = cycle < 1;
    const u = aToB ? cycle : cycle - 1;

    const from = aToB ? posA : posB;
    const to = aToB ? posB : posA;
    ballRef.current.position.lerpVectors(from, to, u);
    ballRef.current.position.y += Math.sin(u * Math.PI) * 1.35;

    puffRefs.current.forEach((p, idx) => {
      if (!p) return;
      if (u > 0.86) {
        const burstU = (u - 0.86) / 0.14;
        const a = (idx / 6) * Math.PI * 2;
        p.visible = true;
        p.position.set(
          to.x + Math.cos(a) * burstU * 0.45,
          to.y + Math.sin(burstU * Math.PI) * 0.35,
          to.z + Math.sin(a) * burstU * 0.45
        );
        p.scale.setScalar((1 - burstU) * 0.08 + 0.02);
      } else {
        p.visible = false;
      }
    });
  });

  return (
    <group>
      <mesh ref={ballRef} castShadow>
        <sphereGeometry args={[0.11, 12, 12]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.8} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            puffRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  );
}

export default function CharacterSystem() {
  const kittyGlb = CONFIG.models.helloKittyGlbUrl;
  const cinnaGlb = CONFIG.models.cinnamorollGlbUrl;

  return (
    <group>
      {/* 1. Hello Kitty — Figure-8 Ice Skater on Pond */}
      <InteractiveCharacter
        id="kitty-skater"
        species="kitty"
        quotes={CONFIG.characterQuotes.helloKitty}
        initialPos={[-6.8, 0.04, 2.2]}
        scale={1.08}
        motionFn={(grp, t, reacting) => {
          const u = t * 0.85;
          const x = -6.8 + Math.sin(u) * 2.15;
          const z = 2.2 + Math.sin(u * 2) * 1.15;
          const dx = Math.cos(u) * 2.15 * 0.85;
          const dz = Math.cos(u * 2) * 2 * 1.15 * 0.85;
          grp.position.set(x, 0.04 + Math.abs(Math.sin(t * 2.5)) * 0.03, z);
          if (!reacting) {
            grp.rotation.y = Math.atan2(dx, dz) + Math.sin(t * 1.6) * 0.2;
          }
        }}
      >
        {(isHappy) => (
          <OptionalGlbWrapper
            url={kittyGlb}
            scale={1}
            fallback={
              <HelloKittyFigure
                variant="skater"
                isHappy={isHappy}
                isSkating
                blinkOffset={0.4}
              />
            }
          />
        )}
      </InteractiveCharacter>
      <SkaterSparkles />

      {/* 2 & 3. Hello Kitty Pair — Snowball Fight in Snow Clearing */}
      <SnowballFightProp />

      <InteractiveCharacter
        id="kitty-snowball-a"
        species="kitty"
        quotes={CONFIG.characterQuotes.helloKitty}
        initialPos={[4.5, 0.02, 4.2]}
        baseRotationY={0.75}
        scale={1.08}
        motionFn={(grp, t, reacting) => {
          const cycle = (t * 0.55) % 2;
          const duck = cycle > 1.86 || cycle < 0.1 ? -0.09 : 0;
          grp.position.set(4.5, 0.02 + duck, 4.2);
          if (!reacting) grp.rotation.y = 0.78 + Math.sin(t * 2) * 0.08;
        }}
      >
        {(isHappy) => (
          <OptionalGlbWrapper
            url={kittyGlb}
            scale={1}
            fallback={
              <HelloKittyFigure
                variant="santa"
                isHappy={isHappy}
                throwPhase={0.5}
                blinkOffset={1.2}
              />
            }
          />
        )}
      </InteractiveCharacter>

      <InteractiveCharacter
        id="kitty-snowball-b"
        species="kitty"
        quotes={CONFIG.characterQuotes.helloKitty}
        initialPos={[7.2, 0.02, 6.8]}
        baseRotationY={-2.35}
        scale={1.08}
        motionFn={(grp, t, reacting) => {
          const cycle = (t * 0.55) % 2;
          const duck = cycle > 0.86 && cycle < 1.1 ? -0.09 : 0;
          grp.position.set(7.2, 0.02 + duck, 6.8);
          if (!reacting) grp.rotation.y = -2.35 + Math.cos(t * 2) * 0.08;
        }}
      >
        {(isHappy) => (
          <OptionalGlbWrapper
            url={kittyGlb}
            scale={1}
            fallback={
              <HelloKittyFigure
                variant="overalls"
                isHappy={isHappy}
                throwPhase={3.6}
                blinkOffset={2.1}
              />
            }
          />
        )}
      </InteractiveCharacter>

      {/* 4. Hello Kitty — Tree Greeter waving warmly at viewer */}
      <InteractiveCharacter
        id="kitty-greeter"
        species="kitty"
        quotes={CONFIG.characterQuotes.helloKitty}
        initialPos={[-2.95, 0.02, 2.55]}
        baseRotationY={0.35}
        scale={1.1}
        motionFn={(grp, t, reacting) => {
          grp.position.set(-2.95, 0.02 + Math.sin(t * 2.2) * 0.02, 2.55);
          if (!reacting) grp.rotation.y = 0.35 + Math.sin(t * 1.1) * 0.14;
        }}
      >
        {(isHappy) => (
          <OptionalGlbWrapper
            url={kittyGlb}
            scale={1}
            fallback={
              <HelloKittyFigure
                variant="greeter"
                isHappy={isHappy}
                wavePhase={0.3}
                blinkOffset={0.9}
              />
            }
          />
        )}
      </InteractiveCharacter>

      {/* 5. Cinnamoroll — Flying gently around Tree Middle Tiers chasing a glowing snowflake */}
      <InteractiveCharacter
        id="cinnamoroll-flyer"
        species="cinnamoroll"
        quotes={CONFIG.characterQuotes.cinnamoroll}
        initialPos={[3.1, 3.8, 0]}
        scale={1.02}
        motionFn={(grp, t, reacting) => {
          const angle = t * 0.52;
          const r = 3.25;
          grp.position.set(
            Math.cos(angle) * r,
            3.75 + Math.sin(t * 1.8) * 0.42,
            Math.sin(angle) * r
          );
          if (!reacting) {
            grp.rotation.y = -angle;
          }
        }}
      >
        {(isHappy) => (
          <OptionalGlbWrapper
            url={cinnaGlb}
            scale={1}
            fallback={
              <CinnamorollFigure
                variant="flyer"
                isHappy={isHappy}
                earFlapSpeed={5.4}
                blinkOffset={0.2}
              />
            }
          />
        )}
      </InteractiveCharacter>

      {/* Glowing Snowflake chased by Cinnamoroll */}
      <GlowingChasedSnowflake />

      {/* 6. Cinnamoroll — Pond & Bench Buddy cheering on Skater Kitty */}
      <InteractiveCharacter
        id="cinnamoroll-pond"
        species="cinnamoroll"
        quotes={CONFIG.characterQuotes.cinnamoroll}
        initialPos={[-4.1, 0.16, 4.8]}
        baseRotationY={-0.85}
        scale={1.06}
        motionFn={(grp, t, reacting) => {
          grp.position.set(-4.1, 0.18 + Math.sin(t * 2.1) * 0.1, 4.8);
          if (!reacting) grp.rotation.y = -0.85 + Math.sin(t * 1.3) * 0.18;
        }}
      >
        {(isHappy) => (
          <OptionalGlbWrapper
            url={cinnaGlb}
            scale={1}
            fallback={
              <CinnamorollFigure
                variant="pond"
                isHappy={isHappy}
                earFlapSpeed={3.6}
                blinkOffset={1.6}
              />
            }
          />
        )}
      </InteractiveCharacter>

      {/* 7. Cinnamoroll — Cottage Courier hovering around cottage & sleigh */}
      <InteractiveCharacter
        id="cinnamoroll-courier"
        species="cinnamoroll"
        quotes={CONFIG.characterQuotes.cinnamoroll}
        initialPos={[5.4, 1.35, -2.0]}
        scale={1.04}
        motionFn={(grp, t, reacting) => {
          const u = t * 0.65;
          const x = 5.4 + Math.cos(u) * 1.25;
          const z = -1.9 + Math.sin(u) * 1.15;
          grp.position.set(x, 1.35 + Math.sin(t * 2.3) * 0.2, z);
          if (!reacting) grp.rotation.y = -u;
        }}
      >
        {(isHappy) => (
          <OptionalGlbWrapper
            url={cinnaGlb}
            scale={1}
            fallback={
              <CinnamorollFigure
                variant="courier"
                isHappy={isHappy}
                earFlapSpeed={4.8}
                blinkOffset={2.7}
              />
            }
          />
        )}
      </InteractiveCharacter>
    </group>
  );
}

function GlowingChasedSnowflake() {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    const angle = t * 0.52 + 0.36;
    const r = 3.25;
    ref.current.position.set(
      Math.cos(angle) * r,
      3.9 + Math.sin(t * 2.1 + 0.5) * 0.38,
      Math.sin(angle) * r
    );
    ref.current.rotation.z = t * 1.6;
    ref.current.rotation.y = t * 1.2;
  });

  return (
    <mesh ref={ref}>
      <octahedronGeometry args={[0.16, 0]} />
      <meshStandardMaterial color="#E0F2FE" emissive="#BAE6FD" emissiveIntensity={2.2} toneMapped={false} />
    </mesh>
  );
}
