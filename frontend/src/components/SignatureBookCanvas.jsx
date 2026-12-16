import { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

class WebGLErrorBoundary extends Component {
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

function createParchmentTexture(side = 'left', highlightActive = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');

  // Rich parchment gradient
  const grad = ctx.createLinearGradient(
    side === 'left' ? 512 : 0,
    0,
    side === 'left' ? 0 : 512,
    0
  );
  grad.addColorStop(0, '#D7C39D');
  grad.addColorStop(0.14, '#EFE4CE');
  grad.addColorStop(0.75, '#F6EEDF');
  grad.addColorStop(1, '#E1CEAA');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 680);

  // Subtle paper grain
  for (let i = 0; i < 2400; i += 1) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 680;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(85, 58, 25, 0.03)' : 'rgba(255, 252, 240, 0.04)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Gilded border frame
  ctx.strokeStyle = 'rgba(182, 138, 42, 0.48)';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 38, 444, 604);
  ctx.strokeStyle = 'rgba(182, 138, 42, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(42, 46, 428, 588);

  // Chapter ornament
  ctx.fillStyle = 'rgba(130, 92, 28, 0.72)';
  ctx.font = '600 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(side === 'left' ? '✧  LIBER I  ✧' : '✦  WANDERLIT  ✦', 256, 94);

  // Calligraphic text lines
  for (let row = 0; row < 20; row += 1) {
    const y = 140 + row * 23;
    const indent = row === 0 ? 44 : 0;
    const lineWidth = row % 6 === 5 ? 240 : 356 - indent;
    const xStart = 78 + indent;

    if (highlightActive && (row === 4 || row === 5 || row === 12)) {
      ctx.fillStyle = 'rgba(229, 193, 88, 0.42)';
      ctx.fillRect(xStart - 4, y - 9, lineWidth + 8, 13);
    }

    ctx.fillStyle = 'rgba(54, 38, 26, 0.38)';
    ctx.fillRect(xStart, y - 3, lineWidth, 3);
  }

  // Spine shadow near inner edge
  const spineGrad = ctx.createLinearGradient(
    side === 'left' ? 445 : 0,
    0,
    side === 'left' ? 512 : 67,
    0
  );
  if (side === 'left') {
    spineGrad.addColorStop(0, 'rgba(30, 18, 12, 0)');
    spineGrad.addColorStop(1, 'rgba(25, 14, 10, 0.48)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(445, 0, 67, 680);
  } else {
    spineGrad.addColorStop(0, 'rgba(25, 14, 10, 0.48)');
    spineGrad.addColorStop(1, 'rgba(30, 18, 12, 0)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(0, 0, 67, 680);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createCurvedPageGeometry(width, height, side = 'left') {
  const segX = 22;
  const segY = 8;
  const geometry = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geometry.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    const rawX = pos.getX(i);
    // Normalize 0 at spine -> 1 at outer page edge
    const t = side === 'right' ? (rawX + width / 2) / width : (width / 2 - rawX) / width;
    const arch = Math.sin(t * Math.PI) * 0.22 - t * 0.06;
    pos.setZ(i, arch);
  }

  geometry.computeVertexNormals();
  return geometry;
}

function GoldParticles({ count, scrollProgressRef, tintColor, reducedMotion }) {
  const pointsRef = useRef(null);

  const { positions, speeds, offsets } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const off = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + (i % 7) * 0.35;
      const radius = 0.7 + ((i * 19) % 100) / 36;
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = ((i * 29) % 100) / 25 - 2.0;
      pos[i * 3 + 2] = Math.sin(angle) * radius * 0.65 - 0.5;
      spd[i] = 0.14 + (i % 5) * 0.05;
      off[i] = i * 0.45;
    }
    return { positions: pos, speeds: spd, offsets: off };
  }, [count]);

  useFrame(({ clock }, delta) => {
    if (!pointsRef.current || reducedMotion) return;
    const attr = pointsRef.current.geometry.attributes.position;
    const arr = attr.array;
    const t = clock.getElapsedTime();
    const scrollBoost = 1 + scrollProgressRef.current * 0.4;

    for (let i = 0; i < count; i += 1) {
      const idx = i * 3;
      arr[idx + 1] += delta * speeds[i] * scrollBoost;
      arr[idx] += Math.sin(t * 0.6 + offsets[i]) * delta * 0.06;
      if (arr[idx + 1] > 2.6) {
        arr[idx + 1] = -2.1;
      }
    }
    attr.needsUpdate = true;
    pointsRef.current.rotation.y = Math.sin(t * 0.12) * 0.15;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color={tintColor}
        size={0.045}
        transparent
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function OpenBookModel({
  scrollProgressRef,
  activeTint,
  ambienceMode,
  isMobile,
  reducedMotion,
  mouseRef,
}) {
  const groupRef = useRef(null);
  const portalRef = useRef(null);
  const leafOneRef = useRef(null);
  const leafTwoRef = useRef(null);
  const leafThreeRef = useRef(null);
  const warmLightRef = useRef(null);

  const leftGeo = useMemo(() => createCurvedPageGeometry(1.58, 2.15, 'left'), []);
  const rightGeo = useMemo(() => createCurvedPageGeometry(1.58, 2.15, 'right'), []);
  const turningGeo = useMemo(() => {
    const geo = createCurvedPageGeometry(1.56, 2.12, 'right');
    geo.translate(0.78, 0, 0);
    return geo;
  }, []);

  const leftTex = useMemo(
    () => createParchmentTexture('left', true),
    []
  );
  const rightTex = useMemo(
    () => createParchmentTexture('right', true),
    []
  );

  useEffect(() => {
    return () => {
      leftGeo.dispose();
      rightGeo.dispose();
      turningGeo.dispose();
      leftTex.dispose();
      rightTex.dispose();
    };
  }, [leftGeo, rightGeo, turningGeo, leftTex, rightTex]);

  const targetColor = useMemo(() => new THREE.Color(activeTint || '#E5C158'), [activeTint]);

  useFrame((state) => {
    const { clock, camera } = state;
    const p = scrollProgressRef.current;
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const mouseX = reducedMotion || isMobile ? 0 : mouseRef.current.x;
    const mouseY = reducedMotion || isMobile ? 0 : mouseRef.current.y;

    if (groupRef.current) {
      // Choreography across 8 sections (p = 0..1)
      let targetX = isMobile ? 0 : 1.05;
      let targetY = isMobile ? -0.15 : -0.05;
      let targetZ = isMobile ? -0.8 : 0.15;
      let targetRotX = 0.42;
      let targetRotY = isMobile ? -0.08 : -0.34;
      let targetRotZ = -0.04;
      let targetScale = isMobile ? 0.72 : 1.05;

      if (p < 0.14) {
        // Section 01 Hero
        const local = p / 0.14;
        targetX = isMobile ? 0 : 1.15 - local * 0.9;
        targetY = isMobile ? -0.2 : -0.06;
        targetZ = isMobile ? -0.9 : 0.2 - local * 0.35;
        targetRotX = 0.38 + local * 0.12;
        targetRotY = (isMobile ? 0 : -0.32) + local * 0.25;
        targetScale = isMobile ? 0.74 : 1.06;
      } else if (p < 0.28) {
        // Section 02 Discover (center stage)
        const local = (p - 0.14) / 0.14;
        targetX = isMobile ? 0 : 0.15 - local * 0.25;
        targetY = -0.02;
        targetZ = isMobile ? -1.1 : -0.35;
        targetRotX = 0.50;
        targetRotY = -0.07 + local * 0.22;
        targetScale = isMobile ? 0.68 : 0.92;
      } else if (p < 0.43) {
        // Section 03 Experience
        const local = (p - 0.28) / 0.15;
        targetX = isMobile ? 0 : -0.95 + local * 0.15;
        targetY = 0.05;
        targetZ = isMobile ? -1.0 : 0.15;
        targetRotX = 0.56;
        targetRotY = isMobile ? 0 : 0.36;
        targetRotZ = 0.04;
        targetScale = isMobile ? 0.68 : 1.0;
      } else if (p < 0.58) {
        // Section 04 Author
        const local = (p - 0.43) / 0.15;
        targetX = isMobile ? 0 : 0.95 - local * 0.15;
        targetY = 0.02;
        targetZ = isMobile ? -1.15 : -0.1;
        targetRotX = 0.46;
        targetRotY = isMobile ? 0 : -0.38;
        targetRotZ = -0.05;
        targetScale = isMobile ? 0.65 : 0.96;
      } else if (p < 0.73) {
        // Section 05 Read Your Way
        targetX = 0;
        targetY = 0.35;
        targetZ = isMobile ? -1.35 : -0.95;
        targetRotX = 0.68;
        targetRotY = 0;
        targetScale = isMobile ? 0.6 : 0.85;
      } else if (p < 0.87) {
        // Section 06 Diverse Voices
        targetX = isMobile ? 0 : -0.85;
        targetY = -0.04;
        targetZ = isMobile ? -1.15 : -0.2;
        targetRotX = 0.48;
        targetRotY = isMobile ? 0 : 0.28;
        targetScale = isMobile ? 0.64 : 0.92;
      } else {
        // Section 07 & 08 Guild / Archive
        targetX = 0;
        targetY = -0.2;
        targetZ = isMobile ? -1.3 : -0.75;
        targetRotX = 0.34;
        targetRotY = Math.sin(t * 0.25) * 0.1;
        targetScale = isMobile ? 0.64 : 0.9;
      }

      const floatOffset = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.065;

      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX + mouseX * 0.16, 0.06);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY + floatOffset - mouseY * 0.1, 0.06);
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, 0.06);

      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX + mouseY * 0.08, 0.06);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY + mouseX * 0.16, 0.06);
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetRotZ, 0.06);

      const s = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.06);
      groupRef.current.scale.setScalar(s);
    }

    // Subtle camera breathing
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, mouseX * 0.22, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.2 + mouseY * 0.14, 0.04);
    camera.lookAt(0, 0, 0);

    // Turning pages driven by scroll progress + subtle idle wave
    const pagePhase = (p * 4.2) % 1;
    if (leafOneRef.current) {
      const angle = THREE.MathUtils.lerp(0.18, Math.PI - 0.18, pagePhase);
      leafOneRef.current.rotation.y = -angle;
    }
    if (leafTwoRef.current) {
      const phase2 = ((p * 4.2 + 0.33) % 1);
      const angle2 = THREE.MathUtils.lerp(0.12, Math.PI - 0.14, phase2);
      leafTwoRef.current.rotation.y = -angle2;
    }
    if (leafThreeRef.current) {
      const idleWave = reducedMotion ? 0.3 : 0.28 + Math.sin(t * 1.4) * 0.08;
      leafThreeRef.current.rotation.y = -idleWave;
    }

    if (portalRef.current) {
      if (!reducedMotion) {
        portalRef.current.rotation.z = t * 0.12;
      }
      const heroGlow = Math.max(0.22, 1 - p * 1.3);
      portalRef.current.material.opacity = heroGlow * 0.48;
      portalRef.current.material.color.lerp(targetColor, 0.05);
    }

    if (warmLightRef.current) {
      const desiredLight =
        ambienceMode === 'candlelight'
          ? new THREE.Color('#FFBA5A')
          : ambienceMode === 'dark'
            ? new THREE.Color('#9D8EC7')
            : targetColor;
      warmLightRef.current.color.lerp(desiredLight, 0.06);
      warmLightRef.current.intensity = ambienceMode === 'candlelight' ? 3.4 : 2.3;
    }
  });

  return (
    <>
      <ambientLight intensity={0.48} color="#cbbba8" />
      <directionalLight position={[3.5, 5.5, 4.5]} intensity={1.45} color="#fff1d6" />
      <pointLight
        ref={warmLightRef}
        position={[0, 1.35, 1.5]}
        intensity={2.8}
        distance={8}
        color={activeTint || '#E5C158'}
      />
      <pointLight position={[-3, -1.5, 2]} intensity={1.1} distance={9} color="#9D8EC7" />

      <group ref={groupRef}>
        {/* Golden Portal Ring behind the book */}
        <mesh ref={portalRef} position={[0, 0.1, -1.15]}>
          <torusGeometry args={[1.95, 0.022, 16, 96]} />
          <meshBasicMaterial color="#E5C158" transparent opacity={0.45} />
        </mesh>
        <mesh position={[0, 0.1, -1.25]}>
          <ringGeometry args={[1.3, 2.3, 64]} />
          <meshBasicMaterial
            color={activeTint || '#3D101C'}
            transparent
            opacity={0.18}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Left & Right Burgundy Leather Cover Boards */}
        <mesh position={[-0.86, 0, -0.14]} rotation={[0, 0.08, 0]}>
          <boxGeometry args={[1.72, 2.32, 0.07]} />
          <meshStandardMaterial color="#3D101C" roughness={0.62} metalness={0.22} />
        </mesh>
        <mesh position={[0.86, 0, -0.14]} rotation={[0, -0.08, 0]}>
          <boxGeometry args={[1.72, 2.32, 0.07]} />
          <meshStandardMaterial color="#3D101C" roughness={0.62} metalness={0.22} />
        </mesh>

        {/* Gold Corner Clasps */}
        {[
          [-1.66, 1.1, -0.1],
          [-1.66, -1.1, -0.1],
          [1.66, 1.1, -0.1],
          [1.66, -1.1, -0.1],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]}>
            <boxGeometry args={[0.14, 0.14, 0.09]} />
            <meshStandardMaterial color="#E5C158" roughness={0.25} metalness={0.85} />
          </mesh>
        ))}

        {/* Embossed Leather & Gold Spine */}
        <mesh position={[0, 0, -0.16]} rotation={[0, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 2.32, 20, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#270A12" roughness={0.55} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.72, -0.17]}>
          <boxGeometry args={[0.24, 0.04, 0.06]} />
          <meshStandardMaterial color="#D4AF37" roughness={0.25} metalness={0.85} />
        </mesh>
        <mesh position={[0, -0.72, -0.17]}>
          <boxGeometry args={[0.24, 0.04, 0.06]} />
          <meshStandardMaterial color="#D4AF37" roughness={0.25} metalness={0.85} />
        </mesh>

        {/* Page Blocks (thickness under curved leaves) */}
        <mesh position={[-0.81, 0, -0.05]} rotation={[0, 0.06, 0]}>
          <boxGeometry args={[1.56, 2.14, 0.12]} />
          <meshStandardMaterial color="#DFCCA6" roughness={0.88} />
        </mesh>
        <mesh position={[0.81, 0, -0.05]} rotation={[0, -0.06, 0]}>
          <boxGeometry args={[1.56, 2.14, 0.12]} />
          <meshStandardMaterial color="#DFCCA6" roughness={0.88} />
        </mesh>

        {/* Curved Left & Right Parchment Top Pages */}
        <mesh geometry={leftGeo} position={[-0.79, 0, 0.02]}>
          <meshStandardMaterial map={leftTex} roughness={0.78} metalness={0.04} />
        </mesh>
        <mesh geometry={rightGeo} position={[0.79, 0, 0.02]}>
          <meshStandardMaterial map={rightTex} roughness={0.78} metalness={0.04} />
        </mesh>

        {/* Animated Turning Pages anchored at the spine */}
        <mesh ref={leafOneRef} geometry={turningGeo} position={[0, 0, 0.05]}>
          <meshStandardMaterial
            map={rightTex}
            roughness={0.75}
            side={THREE.DoubleSide}
            transparent
            opacity={0.96}
          />
        </mesh>
        <mesh ref={leafTwoRef} geometry={turningGeo} position={[0, 0, 0.045]}>
          <meshStandardMaterial
            map={leftTex}
            roughness={0.78}
            side={THREE.DoubleSide}
            transparent
            opacity={0.92}
          />
        </mesh>
        <mesh ref={leafThreeRef} geometry={turningGeo} position={[0, 0, 0.04]}>
          <meshStandardMaterial
            color="#F5ECD8"
            roughness={0.8}
            side={THREE.DoubleSide}
            transparent
            opacity={0.88}
          />
        </mesh>
      </group>

      <GoldParticles
        count={isMobile ? 42 : 135}
        scrollProgressRef={scrollProgressRef}
        tintColor={activeTint || '#E5C158'}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default function SignatureBookCanvas({
  scrollProgressRef,
  activeTint = '#E5C158',
  ambienceMode = 'candlelight',
  isMobile = false,
  reducedMotion = false,
}) {
  const mouseRef = useRef({ x: 0, y: 0 });
  const [radialPos, setRadialPos] = useState({ x: 50, y: 35 });

  useEffect(() => {
    if (isMobile || reducedMotion) return undefined;

    const handleMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseRef.current = { x: nx, y: ny };
      setRadialPos({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [isMobile, reducedMotion]);

  const fallbackView = (
    <div className="fixed inset-0 pointer-events-none z-10 flex items-center justify-center opacity-35">
      <div className="w-72 h-72 rounded-full border border-[#E5C158]/30 bg-radial from-[#E5C158]/15 via-[#3D101C]/20 to-transparent blur-xl" />
    </div>
  );

  return (
    <>
      {/* Subtle mouse-following champagne gold radial light */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-700"
        style={{
          background: `radial-gradient(620px circle at ${radialPos.x}% ${radialPos.y}%, ${
            ambienceMode === 'dark'
              ? 'rgba(157, 142, 199, 0.13)'
              : 'rgba(229, 193, 88, 0.11)'
          }, transparent 68%)`,
        }}
      />

      {/* Persistent 3D Open-Book Centerpiece */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-10"
      >
        <WebGLErrorBoundary fallback={fallbackView}>
          <Canvas
            dpr={isMobile ? [1, 1.25] : [1, 1.75]}
            camera={{ position: [0, 0.2, 5.1], fov: 40 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          >
            <fog attach="fog" args={['#0B0A0C', 6.5, 13.5]} />
            <OpenBookModel
              scrollProgressRef={scrollProgressRef}
              activeTint={activeTint}
              ambienceMode={ambienceMode}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              mouseRef={mouseRef}
            />
          </Canvas>
        </WebGLErrorBoundary>
      </div>
    </>
  );
}
