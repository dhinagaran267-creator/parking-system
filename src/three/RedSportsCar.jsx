import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const WHEEL_POSITIONS = [
  [-0.9, 0.35, 1.32],
  [0.9, 0.35, 1.32],
  [-0.93, 0.37, -1.26],
  [0.93, 0.37, -1.26],
];
const SPOKES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (i * Math.PI) / 5);

function buildBodyGeo() {
  const s = new THREE.Shape();
  s.moveTo(-2.14, 0.23);
  s.lineTo(2.06, 0.21);
  s.bezierCurveTo(2.28, 0.24, 2.36, 0.42, 2.26, 0.59);
  s.bezierCurveTo(2.12, 0.76, 1.56, 0.87, 0.96, 0.9);
  s.bezierCurveTo(0.62, 1.1, 0.34, 1.33, 0.06, 1.37);
  s.bezierCurveTo(-0.36, 1.4, -0.82, 1.33, -1.24, 1.14);
  s.bezierCurveTo(-1.6, 0.99, -1.92, 0.92, -2.16, 0.82);
  s.bezierCurveTo(-2.25, 0.66, -2.23, 0.37, -2.14, 0.23);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.58,
    bevelEnabled: true,
    bevelThickness: 0.19,
    bevelSize: 0.1,
    bevelSegments: 5,
    curveSegments: 22,
  });
  g.translate(0, 0, -0.79);
  g.rotateY(-Math.PI / 2);
  g.computeVertexNormals();
  return g;
}

function buildGlassGeo() {
  const s = new THREE.Shape();
  s.moveTo(-1.32, 0.92);
  s.lineTo(0.86, 0.92);
  s.bezierCurveTo(0.56, 1.09, 0.3, 1.28, 0.06, 1.32);
  s.bezierCurveTo(-0.34, 1.35, -0.74, 1.29, -1.12, 1.11);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.48,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.03,
    bevelSegments: 3,
    curveSegments: 16,
  });
  g.translate(0, 0, -0.74);
  g.rotateY(-Math.PI / 2);
  g.computeVertexNormals();
  return g;
}

function GLBLoader({ url, wheelSpeed, color }) {
  const { scene } = useGLTF(url);
  const wheels = useRef([]);
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    const box = new THREE.Box3().setFromObject(c);
    const maxDim = Math.max(...box.getSize(new THREE.Vector3()).toArray()) || 1;
    c.scale.setScalar(4.5 / maxDim);
    const sb = new THREE.Box3().setFromObject(c);
    const center = sb.getCenter(new THREE.Vector3());
    c.position.set(-center.x, -sb.min.y, -center.z);
    wheels.current = [];
    c.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        const nm = (o.name || '').toLowerCase();
        if (nm.includes('wheel') || nm.includes('tire') || nm.includes('rim')) wheels.current.push(o);
        if (nm.includes('body') || nm.includes('paint')) {
          o.material = new THREE.MeshPhysicalMaterial({ color, metalness: 0.8, roughness: 0.12, clearcoat: 1 });
        }
      }
    });
    return c;
  }, [scene, color]);

  useFrame((_, d) => {
    if (!wheelSpeed) return;
    wheels.current.forEach((m) => (m.rotation.x += wheelSpeed * d * 2.8));
  });
  return <primitive object={cloned} />;
}

class GLBBoundary extends Component {
  state = { err: false };
  static getDerivedStateFromError() { return { err: true }; }
  render() { return this.state.err ? this.props.fallback : this.props.children; }
}

function SculptedCar({
  color = '#D11111',
  wheelSpeed = 0,
  headlights = true,
  lod = 'hero',
  showBeam = false,
  steerAngle = 0,
  braking = false,
  reversing = false,
}) {
  const wheelRefs = useRef([]);
  const frontSteerRefs = useRef([]);
  const bodyGeo = useMemo(() => buildBodyGeo(), []);
  const glassGeo = useMemo(() => buildGlassGeo(), []);
  const isHero = lod === 'hero';

  useFrame((_, delta) => {
    frontSteerRefs.current.forEach((g) => {
      if (g) g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, steerAngle, Math.min(delta * 10, 1));
    });
    if (!wheelSpeed) return;
    const step = wheelSpeed * delta * 2.9;
    wheelRefs.current.forEach((w) => {
      if (w) w.rotation.x += step;
    });
  });

  return (
    <group>
      <mesh geometry={bodyGeo} castShadow={isHero} receiveShadow>
        <meshPhysicalMaterial
          color={color}
          metalness={0.8}
          roughness={0.13}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={2.1}
        />
      </mesh>
      <mesh geometry={glassGeo}>
        <meshPhysicalMaterial color="#080E1A" metalness={0.94} roughness={0.04} clearcoat={1} transparent opacity={0.95} />
      </mesh>
      <mesh position={[0, 0.2, 0.04]}>
        <boxGeometry args={[1.9, 0.09, 4.32]} />
        <meshStandardMaterial color="#090B10" roughness={0.45} metalness={0.45} />
      </mesh>
      {/* Rear wing spoiler */}
      {isHero && (
        <group position={[0, 1.07, -1.96]}>
          <mesh position={[-0.46, -0.13, 0.04]}><boxGeometry args={[0.07, 0.28, 0.16]} /><meshStandardMaterial color="#0B0E14" /></mesh>
          <mesh position={[0.46, -0.13, 0.04]}><boxGeometry args={[0.07, 0.28, 0.16]} /><meshStandardMaterial color="#0B0E14" /></mesh>
          <mesh position={[0, 0.02, -0.02]} rotation={[0.08, 0, 0]}>
            <boxGeometry args={[1.66, 0.055, 0.32]} />
            <meshPhysicalMaterial color={color} metalness={0.8} roughness={0.12} clearcoat={1} />
          </mesh>
        </group>
      )}
      {/* Mirrors */}
      <mesh position={[-0.97, 0.94, 0.56]}><sphereGeometry args={[0.1, 10, 10]} /><meshPhysicalMaterial color={color} metalness={0.8} roughness={0.14} clearcoat={1} /></mesh>
      <mesh position={[0.97, 0.94, 0.56]}><sphereGeometry args={[0.1, 10, 10]} /><meshPhysicalMaterial color={color} metalness={0.8} roughness={0.14} clearcoat={1} /></mesh>
      {/* Headlights */}
      {[-0.68, 0.68].map((hx, i) => (
        <mesh key={i} position={[hx, 0.72, 2.02]}>
          <sphereGeometry args={[0.09, 12, 10]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#E0F2FE" emissiveIntensity={headlights ? 3.5 : 0.3} />
        </mesh>
      ))}
      {showBeam && headlights && (
        <>
          <mesh position={[-0.68, 0.04, 5.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.5, 5.8]} />
            <meshBasicMaterial color="#DBEAFE" transparent opacity={0.16} depthWrite={false} />
          </mesh>
          <mesh position={[0.68, 0.04, 5.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.5, 5.8]} />
            <meshBasicMaterial color="#DBEAFE" transparent opacity={0.16} depthWrite={false} />
          </mesh>
        </>
      )}
      {/* Taillight / Brake light bar */}
      <mesh position={[0, 0.77, -2.19]}>
        <boxGeometry args={[1.58, 0.075, 0.08]} />
        <meshStandardMaterial
          color={braking ? '#FF3B3B' : '#FF1F3D'}
          emissive={braking ? '#FF0022' : '#FF1736'}
          emissiveIntensity={braking ? 5.2 : 1.8}
        />
      </mesh>
      {/* Reverse lights */}
      {reversing && (
        <>
          <mesh position={[-0.58, 0.65, -2.2]}>
            <boxGeometry args={[0.24, 0.07, 0.04]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={4.5} />
          </mesh>
          <mesh position={[0.58, 0.65, -2.2]}>
            <boxGeometry args={[0.24, 0.07, 0.04]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={4.5} />
          </mesh>
        </>
      )}
      {/* Wheels */}
      {WHEEL_POSITIONS.map((pos, idx) => (
        <group
          key={idx}
          position={pos}
          ref={(el) => {
            if (idx < 2) frontSteerRefs.current[idx] = el;
          }}
        >
          {isHero && (
            <mesh position={[pos[0] > 0 ? 0.02 : -0.02, 0.06, -0.14]}>
              <boxGeometry args={[0.1, 0.08, 0.14]} />
              <meshStandardMaterial color="#DC2626" roughness={0.28} metalness={0.5} />
            </mesh>
          )}
          <group ref={(el) => (wheelRefs.current[idx] = el)}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow={isHero}>
              <cylinderGeometry args={[idx >= 2 ? 0.37 : 0.35, idx >= 2 ? 0.37 : 0.35, 0.27, isHero ? 28 : 14]} />
              <meshStandardMaterial color="#0A0C10" roughness={0.86} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.23, 0.23, 0.28, isHero ? 16 : 10]} />
              <meshStandardMaterial color="#14171E" roughness={0.16} metalness={0.92} />
            </mesh>
            {isHero && SPOKES.map((ang, si) => (
              <mesh key={si} position={[pos[0] > 0 ? 0.135 : -0.135, 0, 0]} rotation={[ang, 0, 0]}>
                <boxGeometry args={[0.025, 0.44, 0.03]} />
                <meshStandardMaterial color="#272D38" roughness={0.18} metalness={0.9} />
              </mesh>
            ))}
            {isHero && (
              <mesh rotation={[0, 0, Math.PI / 2]} position={[pos[0] > 0 ? 0.145 : -0.145, 0, 0]}>
                <cylinderGeometry args={[0.055, 0.055, 0.025, 12]} />
                <meshStandardMaterial color="#D4AF37" roughness={0.22} metalness={0.92} />
              </mesh>
            )}
          </group>
        </group>
      ))}
    </group>
  );
}

export default function RealSportsCar({ useGlb = true, ...props }) {
  const [hasGlb, setHasGlb] = useState(false);

  useEffect(() => {
    if (!useGlb) return;
    let active = true;
    fetch('/models/red-car.glb', { method: 'HEAD' })
      .then((res) => { if (active && res.ok) setHasGlb(true); })
      .catch(() => {});
    return () => { active = false; };
  }, [useGlb]);

  if (!hasGlb || !useGlb) return <SculptedCar {...props} />;
  return (
    <GLBBoundary fallback={<SculptedCar {...props} />}>
      <Suspense fallback={<SculptedCar {...props} />}>
        <GLBLoader url="/models/red-car.glb" wheelSpeed={props.wheelSpeed} color={props.color || '#D11111'} />
      </Suspense>
    </GLBBoundary>
  );
}
