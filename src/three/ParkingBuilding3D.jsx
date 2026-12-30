import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import RealSportsCar from './RedSportsCar';
import { createAsphaltTextures, createConcreteTexture } from './textures';
import { FLOORS_CONFIG, FLOOR_HEIGHT, STATUS_COLORS } from '../services/parkingData';

// Modern luxury car collection paint palette
const MODERN_CAR_COLORS = [
  '#F8FAFC', // Pearl White
  '#0F172A', // Satin Obsidian
  '#CBD5E1', // Liquid Silver
  '#DC2626', // Guards Red
  '#1D4ED8', // Sapphire Blue
  '#047857', // British Racing Green
  '#D4AF37', // Champagne Gold
  '#334155', // Matte Graphite
  '#06B6D4', // Electric Cyan
  '#EA580C', // Sunset Copper
];

const FLOWER_COLORS = ['#F43F5E', '#F59E0B', '#A855F7', '#EC4899', '#FBBF24', '#38BDF8'];

function Pillars() {
  const ref = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pts = useMemo(() => {
    const arr = [];
    [-46, -23, 0, 23, 46].forEach((x) => [-23, 23].forEach((z) => arr.push([x, z])));
    return arr;
  }, []);

  useEffect(() => {
    const totalH = FLOOR_HEIGHT + 5.8;
    pts.forEach(([x, z], i) => {
      dummy.position.set(x, totalH / 2 - 0.3, z);
      dummy.updateMatrix();
      ref.current?.setMatrixAt(i, dummy.matrix);
    });
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [pts, dummy]);

  return (
    <instancedMesh ref={ref} args={[null, null, pts.length]}>
      <boxGeometry args={[1.05, FLOOR_HEIGHT + 5.8, 1.05]} />
      <meshStandardMaterial color="#EADBC0" roughness={0.38} metalness={0.22} />
    </instancedMesh>
  );
}

/* Ramp connecting Ground VIP Floor (0) to VIP Upper Deck (FLOOR_HEIGHT) */
function FloorRamp() {
  const len = Math.hypot(22, FLOOR_HEIGHT);
  const ang = Math.atan2(FLOOR_HEIGHT, 22);
  return (
    <group>
      <mesh position={[52.5, FLOOR_HEIGHT / 2, 0]} rotation={[ang, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 0.4, len]} />
        <meshStandardMaterial color="#1E293B" roughness={0.62} />
      </mesh>
      {/* Glowing gold ramp side rails */}
      <mesh position={[49.5, FLOOR_HEIGHT / 2 + 0.35, 0]} rotation={[ang, 0, 0]}>
        <boxGeometry args={[0.18, 0.25, len]} />
        <meshStandardMaterial color="#F5C451" emissive="#F5C451" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[55.5, FLOOR_HEIGHT / 2 + 0.35, 0]} rotation={[ang, 0, 0]}>
        <boxGeometry args={[0.18, 0.25, len]} />
        <meshStandardMaterial color="#F5C451" emissive="#F5C451" emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
}

function GardenTree({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.6, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.34, 3.2, 10]} />
        <meshStandardMaterial color="#5C4033" roughness={0.92} />
      </mesh>
      <mesh position={[0, 3.9, 0]} castShadow>
        <sphereGeometry args={[1.65, 14, 12]} />
        <meshStandardMaterial color="#2D6A3E" roughness={0.8} />
      </mesh>
      <mesh position={[0.9, 4.4, 0.5]}>
        <sphereGeometry args={[1.1, 12, 10]} />
        <meshStandardMaterial color="#3F8F4F" roughness={0.8} />
      </mesh>
      <mesh position={[-0.85, 4.2, -0.5]}>
        <sphereGeometry args={[1.05, 12, 10]} />
        <meshStandardMaterial color="#1F5130" roughness={0.84} />
      </mesh>
    </group>
  );
}

function PottedPlant({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.34, 0.84, 16]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.35} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.38, 0.38, 0.08, 14]} />
        <meshStandardMaterial color="#3B2F2F" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.35, 0]} castShadow>
        <sphereGeometry args={[0.62, 12, 10]} />
        <meshStandardMaterial color="#2D6A3E" roughness={0.82} />
      </mesh>
      <mesh position={[0.32, 1.65, 0.2]}>
        <sphereGeometry args={[0.42, 10, 8]} />
        <meshStandardMaterial color="#3F8F4F" roughness={0.8} />
      </mesh>
      <mesh position={[-0.28, 1.58, -0.18]}>
        <sphereGeometry args={[0.38, 10, 8]} />
        <meshStandardMaterial color="#235733" roughness={0.85} />
      </mesh>
    </group>
  );
}

function FlowerBed({ position, size = [10, 2.8], colorOffset = 0 }) {
  const blossoms = useMemo(() => {
    const arr = [];
    const cols = Math.max(4, Math.floor(size[0] / 1.4));
    for (let i = 0; i < cols; i++) {
      const x = -size[0] / 2 + 0.8 + i * ((size[0] - 1.6) / Math.max(cols - 1, 1));
      const z = (i % 2 === 0 ? -0.45 : 0.45) * (size[1] / 2.8);
      arr.push([x, z, FLOWER_COLORS[(i + colorOffset) % FLOWER_COLORS.length]]);
    }
    return arr;
  }, [size, colorOffset]);

  return (
    <group position={position}>
      {/* Stone planter border */}
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[size[0] + 0.4, 0.28, size[1] + 0.4]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.6} />
      </mesh>
      {/* Rich soil bed */}
      <mesh position={[0, 0.29, 0]}>
        <boxGeometry args={[size[0], 0.08, size[1]]} />
        <meshStandardMaterial color="#2D4A2A" roughness={0.95} />
      </mesh>
      {/* Colorful flower clusters */}
      {blossoms.map(([x, z, c], i) => (
        <group key={i} position={[x, 0.52, z]}>
          <mesh>
            <sphereGeometry args={[0.42, 8, 8]} />
            <meshStandardMaterial color="#2F6B3B" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <sphereGeometry args={[0.28, 8, 8]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.35} roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function GardenBollard({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.96, 8]} />
        <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.16, 8]} />
        <meshStandardMaterial color="#FFF3D1" emissive="#FCD34D" emissiveIntensity={3.0} />
      </mesh>
    </group>
  );
}

function ModernFountain({ position }) {
  const ringRef = useRef();
  useFrame((state) => {
    if (ringRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 2.5) * 0.08;
      ringRef.current.scale.set(s, s, 1);
    }
  });
  return (
    <group position={position}>
      {/* Outer marble basin */}
      <mesh position={[0, 0.32, 0]} castShadow>
        <cylinderGeometry args={[4.4, 4.7, 0.64, 32]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.32} metalness={0.18} />
      </mesh>
      {/* Glowing turquoise water pool */}
      <mesh position={[0, 0.56, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.9, 32]} />
        <meshStandardMaterial
          color="#0EA5E9"
          emissive="#0284C7"
          emissiveIntensity={0.65}
          roughness={0.12}
          metalness={0.6}
        />
      </mesh>
      {/* Animated ripple ring */}
      <mesh ref={ringRef} position={[0, 0.59, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.6, 1.9, 32]} />
        <meshBasicMaterial color="#BAE6FD" transparent opacity={0.7} />
      </mesh>
      {/* Center sculpture nozzle */}
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.35, 0.55, 1.2, 16]} />
        <meshStandardMaterial color="#F5C451" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, 1.95, 0]}>
        <sphereGeometry args={[0.42, 12, 12]} />
        <meshStandardMaterial color="#E0F2FE" emissive="#7DD3FC" emissiveIntensity={2.2} transparent opacity={0.85} />
      </mesh>
      <pointLight position={[0, 2.2, 0]} intensity={18} distance={14} color="#7DD3FC" />
    </group>
  );
}

/* Expansive Outer Modern Landscaped Garden surrounding the 2-floor VIP parking building */
function OuterGarden() {
  const treePositions = [
    // South front garden
    [-38, 37], [-22, 39], [-6, 38], [14, 39], [34, 37], [52, 35],
    // North rear garden
    [-40, -37], [-20, -39], [0, -38], [20, -39], [40, -37], [56, -34],
    // West entrance flanks
    [-64, -18], [-66, -2], [-66, 26], [-62, 36],
    // East garden edge
    [68, -22], [70, -6], [70, 10], [68, 26],
  ];

  const hedgeLines = [
    { pos: [-26, 0.55, 31.5], size: [30, 1.1, 1.8] },
    { pos: [18, 0.55, 31.5], size: [36, 1.1, 1.8] },
    { pos: [-24, 0.55, -31.5], size: [34, 1.1, 1.8] },
    { pos: [20, 0.55, -31.5], size: [34, 1.1, 1.8] },
    { pos: [61.5, 0.55, 0], size: [1.8, 1.1, 48] },
  ];

  const bollards = [
    [-46, 28], [-30, 28], [-14, 28], [2, 28], [18, 28], [34, 28], [48, 28],
    [-46, -28], [-22, -28], [2, -28], [26, -28], [48, -28],
  ];

  return (
    <group>
      {/* Lush green manicured outer lawn */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, -0.34, 0]} receiveShadow>
        <planeGeometry args={[210, 150]} />
        <meshStandardMaterial color="#1F4D2B" roughness={0.95} />
      </mesh>

      {/* Sandstone garden walkways around south & north perimeter */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.26, 28.5]} receiveShadow>
        <planeGeometry args={[108, 4.4]} />
        <meshStandardMaterial color="#475569" roughness={0.78} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.26, -28.5]} receiveShadow>
        <planeGeometry args={[108, 4.4]} />
        <meshStandardMaterial color="#475569" roughness={0.78} />
      </mesh>

      {/* Manicured boxwood hedges */}
      {hedgeLines.map((h, i) => (
        <mesh key={`hedge-${i}`} position={h.pos} castShadow receiveShadow>
          <boxGeometry args={h.size} />
          <meshStandardMaterial color="#2A6238" roughness={0.88} />
        </mesh>
      ))}

      {/* Vibrant flower beds */}
      <FlowerBed position={[-32, -0.25, 34.5]} size={[14, 2.8]} colorOffset={0} />
      <FlowerBed position={[-8, -0.25, 34.5]} size={[12, 2.8]} colorOffset={2} />
      <FlowerBed position={[22, -0.25, 34.5]} size={[14, 2.8]} colorOffset={4} />
      <FlowerBed position={[-28, -0.25, -34.5]} size={[14, 2.8]} colorOffset={1} />
      <FlowerBed position={[10, -0.25, -34.5]} size={[14, 2.8]} colorOffset={3} />
      <FlowerBed position={[36, -0.25, -34.5]} size={[12, 2.8]} colorOffset={5} />

      {/* Ornamental trees around the entire outer garden */}
      {treePositions.map(([x, z], i) => (
        <GardenTree key={`tree-${i}`} position={[x, -0.32, z]} scale={0.9 + (i % 3) * 0.18} />
      ))}

      {/* Modern fountain plaza near the VIP entrance */}
      <ModernFountain position={[-60, -0.25, 29.5]} />

      {/* Warm garden walkway bollard lights */}
      {bollards.map(([x, z], i) => (
        <GardenBollard key={`bol-${i}`} position={[x, -0.25, z]} />
      ))}

      {/* Tall perimeter garden lamp posts for full bright outer lighting */}
      {[
        [-42, 33], [-14, 33], [14, 33], [42, 33],
        [-42, -33], [-14, -33], [14, -33], [42, -33],
        [63, -18], [63, 0], [63, 18],
        [-58, -14], [-58, 34],
      ].map(([x, z], i) => (
        <group key={`glamp-${i}`} position={[x, -0.28, z]}>
          <mesh position={[0, 3.0, 0]}>
            <cylinderGeometry args={[0.1, 0.14, 6.0, 8]} />
            <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh position={[0, 6.1, 0]}>
            <sphereGeometry args={[0.38, 12, 10]} />
            <meshStandardMaterial color="#FFFBEB" emissive="#FDE68A" emissiveIntensity={3.6} />
          </mesh>
        </group>
      ))}

      {/* Wide warm ambient garden illumination lights */}
      <pointLight position={[-32, 12, 34]} intensity={42} distance={58} color="#FFE8B6" />
      <pointLight position={[28, 12, 34]} intensity={42} distance={58} color="#FFE8B6" />
      <pointLight position={[-32, 12, -34]} intensity={38} distance={56} color="#FFE8B6" />
      <pointLight position={[28, 12, -34]} intensity={38} distance={56} color="#FFE8B6" />
      <pointLight position={[64, 12, 0]} intensity={40} distance={55} color="#FFE8B6" />
    </group>
  );
}

function StreetLamp({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 2.2, 0]}>
        <cylinderGeometry args={[0.07, 0.1, 4.4, 8]} />
        <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 4.45, 0]}>
        <boxGeometry args={[0.75, 0.12, 0.35]} />
        <meshStandardMaterial color="#FFF3D1" emissive="#FCD34D" emissiveIntensity={2.8} />
      </mesh>
    </group>
  );
}

function ZebraCrosswalk({ position }) {
  const stripes = Array.from({ length: 9 }, (_, i) => (i - 4) * 1.15);
  return (
    <group position={position}>
      {stripes.map((offset, idx) => (
        <mesh key={idx} position={[0, 0.02, offset]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.4, 0.55]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/* Luxury Gold & Black Marble "VIP CAR PARKING" Entrance Canopy */
function LuxuryEntranceCanopy({ position }) {
  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 5.2, 0]} castShadow>
        <boxGeometry args={[14.2, 1.95, 3.8]} />
        <meshStandardMaterial color="#0D0E12" roughness={0.22} metalness={0.65} />
      </mesh>
      <mesh position={[0, 6.22, 1.92]}>
        <boxGeometry args={[14.4, 0.15, 0.12]} />
        <meshStandardMaterial color="#F5C451" emissive="#F5C451" emissiveIntensity={2.8} metalness={0.8} />
      </mesh>
      <mesh position={[0, 4.18, 1.92]}>
        <boxGeometry args={[14.4, 0.15, 0.12]} />
        <meshStandardMaterial color="#F5C451" emissive="#F5C451" emissiveIntensity={2.8} metalness={0.8} />
      </mesh>
      <Text
        position={[0, 5.2, 1.95]}
        fontSize={0.94}
        color="#F8D26A"
        letterSpacing={0.07}
        anchorX="center"
        anchorY="middle"
      >
        VIP CAR PARKING
      </Text>
      <Text
        position={[0, 5.2, -1.95]}
        rotation={[0, Math.PI, 0]}
        fontSize={0.78}
        color="#F8D26A"
        letterSpacing={0.06}
        anchorX="center"
        anchorY="middle"
      >
        200 MODERN CARS
      </Text>

      {[-4.8, -1.6, 1.6, 4.8].map((lx, i) => (
        <mesh key={i} position={[lx, 4.21, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.26, 14]} />
          <meshStandardMaterial color="#FFF7E0" emissive="#FCD34D" emissiveIntensity={3.2} />
        </mesh>
      ))}
      <pointLight position={[0, 3.8, 0.8]} intensity={32} distance={20} color="#FFE4B5" />

      {[-6.2, 6.2].map((px, i) => (
        <group key={i} position={[px, 2.1, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.1, 4.2, 1.3]} />
            <meshStandardMaterial color="#EADBC0" roughness={0.35} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.68]}>
            <boxGeometry args={[0.09, 3.6, 0.05]} />
            <meshStandardMaterial color="#F5C451" emissive="#F5C451" emissiveIntensity={2.5} />
          </mesh>
        </group>
      ))}

      {[-6.2, 6.2].map((px, i) => (
        <group key={`curb-${i}`} position={[px, 0.14, 1.45]}>
          {[-0.9, -0.3, 0.3, 0.9].map((ox, j) => (
            <mesh key={j} position={[ox, 0, 0]}>
              <boxGeometry args={[0.58, 0.28, 0.45]} />
              <meshStandardMaterial color={j % 2 === 0 ? '#F5B82E' : '#111827'} roughness={0.65} />
            </mesh>
          ))}
        </group>
      ))}

      <PottedPlant position={[-7.6, 0, 1.3]} scale={1.15} />
      <PottedPlant position={[7.6, 0, 1.3]} scale={1.15} />
    </group>
  );
}

/* Lane markings: dashed white center line & gold perimeter stripes */
function FloorLaneMarkings({ elevation }) {
  const dashes = useMemo(() => Array.from({ length: 22 }, (_, i) => -42 + i * 4.0), []);
  return (
    <group position={[0, elevation + 0.05, 0]}>
      {[-11.35, 11.35].map((laneZ) =>
        dashes.map((x, i) => (
          <mesh key={`${laneZ}-${i}`} position={[x, 0, laneZ]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.0, 0.18]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.55} />
          </mesh>
        ))
      )}
      <mesh position={[0, 0, 23.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[92, 0.24]} />
        <meshStandardMaterial color="#F5C451" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0, -23.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[92, 0.24]} />
        <meshStandardMaterial color="#F5C451" roughness={0.45} />
      </mesh>
    </group>
  );
}

function SlotBay({ slot, selected, onSelect, idx }) {
  const [hover, setHover] = useState(false);
  const color = selected ? '#246BFD' : STATUS_COLORS[slot.status] || STATUS_COLORS.available;
  const shortNum = slot.slot_number.split('-')[1] || slot.id;
  const lineColor = slot.floor_id === 'VIP' ? '#F5C451' : '#F5B82E';

  return (
    <group
      position={slot.position}
      rotation={[0, slot.rotationY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHover(false);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(slot);
      }}
    >
      {/* Subtle status tint pad */}
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.0, 5.2]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={selected ? 0.65 : hover ? 0.48 : 0.2}
        />
      </mesh>

      {/* Gold VIP parking bay divider lines */}
      <mesh position={[-1.6, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.14, 5.3]} />
        <meshStandardMaterial color={lineColor} roughness={0.42} metalness={0.35} />
      </mesh>
      <mesh position={[1.6, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.14, 5.3]} />
        <meshStandardMaterial color={lineColor} roughness={0.42} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.09, -2.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.34, 0.14]} />
        <meshStandardMaterial color={lineColor} roughness={0.42} metalness={0.35} />
      </mesh>

      {/* Status LED front curb bar */}
      <mesh position={[0, 0.14, 2.52]}>
        <boxGeometry args={[2.55, 0.07, 0.16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={selected || hover ? 3.5 : 1.45}
        />
      </mesh>

      {/* Painted Bay Number on floor */}
      <Text
        position={[0, 0.11, 2.95]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.5}
        color="#F8FAFC"
        anchorX="center"
        anchorY="middle"
      >
        {shortNum}
      </Text>

      {/* Modern Luxury Car Collection */}
      {slot.status === 'occupied' && (
        <RealSportsCar
          useGlb={false}
          color={MODERN_CAR_COLORS[idx % MODERN_CAR_COLORS.length]}
          wheelSpeed={0}
          headlights={false}
          lod="parked"
        />
      )}
    </group>
  );
}

const BIKE_COLORS = ['#B7F536', '#EF4444', '#246BFD', '#F8FAFC', '#F5C451', '#06B6D4'];

function StylizedMotorcycle({ position, color = '#B7F536', rotationY = 0 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Rear & front tires */}
      <mesh position={[0, 0.34, -0.62]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.32, 0.32, 0.16, 14]} />
        <meshStandardMaterial color="#0A0C10" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.34, 0.62]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.3, 0.3, 0.14, 14]} />
        <meshStandardMaterial color="#0A0C10" roughness={0.85} />
      </mesh>
      {/* Sporty fairing & body tank */}
      <mesh position={[0, 0.72, 0.05]} castShadow>
        <boxGeometry args={[0.34, 0.36, 1.1]} />
        <meshPhysicalMaterial color={color} metalness={0.78} roughness={0.18} clearcoat={1} />
      </mesh>
      {/* Seat */}
      <mesh position={[0, 0.88, -0.25]}>
        <boxGeometry args={[0.26, 0.1, 0.52]} />
        <meshStandardMaterial color="#111827" roughness={0.75} />
      </mesh>
      {/* Handlebars */}
      <mesh position={[0, 1.0, 0.48]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 0.68, 8]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Headlight */}
      <mesh position={[0, 0.84, 0.66]}>
        <sphereGeometry args={[0.08, 10, 8]} />
        <meshStandardMaterial color="#FFFFFF" emissive="#E0F2FE" emissiveIntensity={3.0} />
      </mesh>
      {/* Taillight */}
      <mesh position={[0, 0.82, -0.58]}>
        <boxGeometry args={[0.18, 0.05, 0.05]} />
        <meshStandardMaterial color="#FF1F3D" emissive="#FF1736" emissiveIntensity={2.4} />
      </mesh>
    </group>
  );
}

/* Dedicated 3D Bike Parking Pavilion next to the entrance garden */
function BikeParkingZone3D({ position = [-66, -0.2, -14] }) {
  const xs = [-8.5, -5.1, -1.7, 1.7, 5.1, 8.5];
  return (
    <group position={position}>
      {/* Polished concrete pad */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[23, 0.14, 12]} />
        <meshStandardMaterial color="#1E293B" roughness={0.6} metalness={0.22} />
      </mesh>

      {/* Lime LED center lane guidance strip */}
      <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20.5, 0.28]} />
        <meshStandardMaterial color="#B7F536" emissive="#B7F536" emissiveIntensity={2.2} />
      </mesh>

      {/* Yellow painted bike bays & motorcycles (2 rows × 6 bays = 12 display bays) */}
      {xs.map((x, idx) => (
        <group key={`bike-row-${idx}`}>
          {/* Divider lines */}
          <mesh position={[x - 1.5, 0.14, -3.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.1, 3.8]} />
            <meshStandardMaterial color="#F5C451" />
          </mesh>
          <mesh position={[x - 1.5, 0.14, 3.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.1, 3.8]} />
            <meshStandardMaterial color="#F5C451" />
          </mesh>

          {/* Back row motorcycles */}
          <StylizedMotorcycle
            position={[x, 0.13, -3.4]}
            color={BIKE_COLORS[idx % BIKE_COLORS.length]}
            rotationY={0}
          />
          {/* Front row motorcycles */}
          {idx % 2 === 0 && (
            <StylizedMotorcycle
              position={[x, 0.13, 3.4]}
              color={BIKE_COLORS[(idx + 2) % BIKE_COLORS.length]}
              rotationY={Math.PI}
            />
          )}
        </group>
      ))}

      {/* Support pillars */}
      {[[-10.8, -5.2], [10.8, -5.2], [-10.8, 5.2], [10.8, 5.2]].map(([px, pz], i) => (
        <mesh key={`bp-${i}`} position={[px, 2.3, pz]} castShadow>
          <boxGeometry args={[0.45, 4.6, 0.45]} />
          <meshStandardMaterial color="#EADBC0" roughness={0.35} metalness={0.25} />
        </mesh>
      ))}

      {/* Modern Bike Canopy Roof */}
      <mesh position={[0, 4.75, 0]} castShadow>
        <boxGeometry args={[23.6, 0.5, 12.6]} />
        <meshStandardMaterial color="#0D1220" metalness={0.7} roughness={0.26} />
      </mesh>
      {/* Lime glowing architectural roof strip */}
      <mesh position={[0, 4.62, 6.32]}>
        <boxGeometry args={[23.8, 0.16, 0.1]} />
        <meshStandardMaterial color="#B7F536" emissive="#B7F536" emissiveIntensity={2.8} />
      </mesh>
      <mesh position={[0, 4.62, -6.32]}>
        <boxGeometry args={[23.8, 0.16, 0.1]} />
        <meshStandardMaterial color="#B7F536" emissive="#B7F536" emissiveIntensity={1.8} />
      </mesh>

      {/* Sign */}
      <mesh position={[0, 5.55, 6.1]}>
        <boxGeometry args={[12.4, 1.3, 0.35]} />
        <meshStandardMaterial color="#0D0E12" metalness={0.75} roughness={0.25} />
      </mesh>
      <Text
        position={[0, 5.55, 6.32]}
        fontSize={0.78}
        color="#B7F536"
        letterSpacing={0.08}
        anchorX="center"
        anchorY="middle"
      >
        BIKE PARKING ZONE
      </Text>

      {/* Overhead warm lights */}
      {[-6, 0, 6].map((lx, i) => (
        <mesh key={`bl-${i}`} position={[lx, 4.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.35, 12]} />
          <meshStandardMaterial color="#FFFBEB" emissive="#FDE68A" emissiveIntensity={3.2} />
        </mesh>
      ))}
      <pointLight position={[0, 4.2, 0]} intensity={30} distance={24} color="#E2F8C5" />
    </group>
  );
}

/* 2 Dedicated Rows of Bike Parking inside each floor (G & VIP Upper Deck) */
function FloorBikeRows({ elevation, floorId }) {
  const zSlots = [-21.5, -19.1, -16.7, -14.3, 14.3, 16.7, 19.1, 21.5];
  const colorShift = floorId === 'VIP' ? 3 : 0;

  return (
    <group position={[0, elevation + 0.06, 0]}>
      {/* Two rows: West Row (x = -46.6) & East Row (x = +46.6) */}
      {[
        { x: -46.6, rotY: Math.PI / 2, lineOffset: -0.95 },
        { x: 46.6, rotY: -Math.PI / 2, lineOffset: 0.95 },
      ].map((row, rIdx) => (
        <group key={`bike-deck-row-${rIdx}`}>
          {/* Glowing lime LED strip marking the bike row */}
          <mesh position={[row.x + row.lineOffset * -1.45, 0.03, -17.9]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.16, 10.2]} />
            <meshStandardMaterial color="#B7F536" emissive="#B7F536" emissiveIntensity={1.9} />
          </mesh>
          <mesh position={[row.x + row.lineOffset * -1.45, 0.03, 17.9]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.16, 10.2]} />
            <meshStandardMaterial color="#B7F536" emissive="#B7F536" emissiveIntensity={1.9} />
          </mesh>

          {zSlots.map((z, i) => (
            <group key={`br-${rIdx}-${i}`}>
              {/* Yellow bike bay divider line */}
              <mesh position={[row.x, 0.03, z - 1.15]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[2.6, 0.1]} />
                <meshStandardMaterial color="#F5C451" />
              </mesh>
              {/* Stylized modern motorcycle */}
              <StylizedMotorcycle
                position={[row.x, 0.04, z]}
                color={BIKE_COLORS[(i + rIdx + colorShift) % BIKE_COLORS.length]}
                rotationY={row.rotY}
              />
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

const PRESETS = {
  overview: { pos: [-78, 36, 76], target: [0, 4, 0] },
  top: { pos: [0, 98, 4], target: [0, 4, 0] },
  front: { pos: [0, 22, 86], target: [0, 4, 0] },
  side: { pos: [98, 22, 0], target: [0, 4, 0] },
  entrance: { pos: [-68, 9, 26], target: [-48, 3.2, 11.35] },
  bike: { pos: [-66, 11, 6], target: [-66, 1.6, -14] },
};

/* Optional Drivable Car when Car Control mode is toggled ON */
function ControlledCar({ activeFloor, controlsRef, carStateRef, onTelemetry }) {
  const ref = useRef();
  const telemTimer = useRef(0);
  const [vis, setVis] = useState({ steer: 0, braking: false, reversing: false, wheelSpeed: 0 });

  useEffect(() => {
    const fl = FLOORS_CONFIG.find((f) => f.id === activeFloor);
    const st = carStateRef.current;
    st.x = activeFloor === 'VIP' ? -36 : -56;
    st.y = (fl ? fl.elevation : 0) + 0.05;
    st.z = 11.35;
    st.yaw = Math.PI / 2;
    st.speed = 0;
    st.steer = 0;
  }, [activeFloor, carStateRef]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const st = carStateRef.current;
    const ctrl = controlsRef?.current || { steer: 0, accel: false, brake: false, gear: 'D', handbrake: false };

    st.steer = THREE.MathUtils.lerp(st.steer, ctrl.steer || 0, Math.min(dt * 8, 1));
    const wheelAngle = st.steer * 0.56;

    if (ctrl.handbrake || ctrl.gear === 'P') {
      st.speed = THREE.MathUtils.lerp(st.speed, 0, Math.min(dt * 9, 1));
      if (Math.abs(st.speed) < 0.08) st.speed = 0;
    } else if (ctrl.brake) {
      st.speed = THREE.MathUtils.lerp(st.speed, 0, Math.min(dt * 7.5, 1));
      if (Math.abs(st.speed) < 0.08) st.speed = 0;
    } else if (ctrl.accel) {
      if (ctrl.gear === 'D') st.speed = Math.min(st.speed + dt * 10, 16);
      else if (ctrl.gear === 'R') st.speed = Math.max(st.speed - dt * 7, -7.5);
    } else {
      st.speed *= Math.pow(0.28, dt);
      if (Math.abs(st.speed) < 0.05) st.speed = 0;
    }

    if (Math.abs(st.speed) > 0.08) {
      st.yaw += (st.speed / 2.8) * Math.tan(wheelAngle) * dt;
    }

    const minX = st.y < 1 ? -78 : -46;
    st.x = THREE.MathUtils.clamp(st.x + Math.sin(st.yaw) * st.speed * dt, minX, 46);
    st.z = THREE.MathUtils.clamp(st.z + Math.cos(st.yaw) * st.speed * dt, -22, 22);

    if (ref.current) {
      ref.current.position.set(st.x, st.y, st.z);
      ref.current.rotation.set(0, st.yaw, 0);
    }

    telemTimer.current += dt;
    if (telemTimer.current > 0.08) {
      telemTimer.current = 0;
      setVis({
        steer: wheelAngle,
        braking: Boolean(ctrl.brake || ctrl.handbrake),
        reversing: ctrl.gear === 'R',
        wheelSpeed: st.speed * 0.65,
      });
      onTelemetry?.({ speedKmh: Math.round(Math.abs(st.speed) * 3.6), gear: ctrl.gear, handbrake: ctrl.handbrake });
    }
  });

  return (
    <group ref={ref} scale={1.18}>
      <RealSportsCar
        color="#E11D48"
        wheelSpeed={vis.wheelSpeed}
        steerAngle={vis.steer}
        braking={vis.braking}
        reversing={vis.reversing}
        headlights
        showBeam
        lod="hero"
      />
    </group>
  );
}

function CameraController({ mode, activeFloor, carControlEnabled, carStateRef }) {
  const { camera } = useThree();
  const controls = useRef();
  const override = useRef(false);
  const posV = useMemo(() => new THREE.Vector3(), []);
  const tgtV = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    override.current = false;
  }, [mode, activeFloor, carControlEnabled]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    if (carControlEnabled && mode === 'chase' && carStateRef.current) {
      const c = carStateRef.current;
      const sinY = Math.sin(c.yaw);
      const cosY = Math.cos(c.yaw);
      posV.set(c.x - sinY * 12, c.y + 5.2, c.z - cosY * 12);
      tgtV.set(c.x + sinY * 5, c.y + 1.4, c.z + cosY * 5);
      camera.position.lerp(posV, dt * 6);
      controls.current?.target.lerp(tgtV, dt * 6);
      controls.current?.update();
      return;
    }

    if (override.current) return;

    if (activeFloor !== 'ALL') {
      const fl = FLOORS_CONFIG.find((f) => f.id === activeFloor);
      if (fl) {
        if (mode === 'top') {
          posV.set(0, fl.elevation + 68, 2);
        } else if (mode === 'front') {
          posV.set(0, fl.elevation + 18, 68);
        } else if (mode === 'side') {
          posV.set(76, fl.elevation + 18, 0);
        } else if (mode === 'entrance') {
          posV.set(-66, fl.elevation + 10, 26);
        } else {
          posV.set(-54, fl.elevation + 30, 56);
        }
        tgtV.set(0, fl.elevation, 0);
        camera.position.lerp(posV, dt * 3);
        controls.current?.target.lerp(tgtV, dt * 3);
        controls.current?.update();
        return;
      }
    }

    const p = PRESETS[mode] || PRESETS.overview;
    posV.set(...p.pos);
    tgtV.set(...p.target);
    camera.position.lerp(posV, dt * 2.8);
    controls.current?.target.lerp(tgtV, dt * 2.8);
    controls.current?.update();
  });

  return (
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.04}
      rotateSpeed={0.65}
      zoomSpeed={0.75}
      panSpeed={0.75}
      maxPolarAngle={Math.PI / 2.02}
      minDistance={10}
      maxDistance={180}
      onStart={() => {
        override.current = true;
      }}
    />
  );
}

function SceneContent({
  slots,
  selectedSlotId,
  onSelectSlot,
  activeFloor,
  cameraMode,
  carControlEnabled,
  controlsRef,
  onTelemetry,
}) {
  const asphalt = useMemo(() => createAsphaltTextures(18, 12), []);
  const concrete = useMemo(() => createConcreteTexture(), []);
  const carStateRef = useRef({ x: -56, y: 0.05, z: 11.35, yaw: Math.PI / 2, speed: 0, steer: 0 });

  const visibleFloors =
    activeFloor === 'ALL' ? FLOORS_CONFIG : FLOORS_CONFIG.filter((f) => f.id === activeFloor);

  return (
    <>
      <color attach="background" args={['#13203B']} />
      <fog attach="fog" args={['#13203B', 125, 270]} />
      <hemisphereLight args={['#FFFBEB', '#245232', 1.35]} />
      <ambientLight intensity={0.68} color="#FEF3C7" />
      <directionalLight
        position={[48, 76, 46]}
        intensity={2.25}
        color="#FFFDF5"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-48, 14, 18]} intensity={52} distance={75} color="#F5C451" />
      <pointLight position={[42, 18, 14]} intensity={36} distance={70} color="#B7F536" />
      <Environment preset="city" />

      {/* Outer Modern Landscaped Garden */}
      <OuterGarden />

      {/* Entrance Approach Road cutting cleanly through the west garden */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-68, -0.22, 11.35]} receiveShadow>
        <planeGeometry args={[48, 13.5]} />
        <meshStandardMaterial
          map={asphalt.map}
          roughnessMap={asphalt.roughnessMap}
          color="#232A38"
          roughness={0.72}
        />
      </mesh>
      <mesh position={[-68, -0.19, 17.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[44, 0.24]} />
        <meshStandardMaterial color="#F5C451" />
      </mesh>
      <mesh position={[-68, -0.19, 5.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[44, 0.24]} />
        <meshStandardMaterial color="#F5C451" />
      </mesh>

      <ZebraCrosswalk position={[-57.5, -0.17, 11.35]} />
      <StreetLamp position={[-62, -0.2, 4.0]} />
      <StreetLamp position={[-62, -0.2, 18.6]} />
      <StreetLamp position={[-76, -0.2, 4.0]} />
      <StreetLamp position={[-76, -0.2, 18.6]} />

      {/* 2-Floor VIP Parking Building (100 cars per floor = 200 modern cars) */}
      {visibleFloors.map((floor) => {
        const flSlots = slots.filter((s) => s.floor_id === floor.id);
        return (
          <group key={floor.id}>
            <mesh position={[0, floor.elevation - 0.2, 0]} receiveShadow>
              <boxGeometry args={[98, 0.44, 50]} />
              <meshStandardMaterial map={concrete} color="#283142" roughness={0.7} metalness={0.2} />
            </mesh>
            <FloorLaneMarkings elevation={floor.elevation} />
            {/* 2 Rows of Bike Parking inside each floor (G & VIP Upper Deck) */}
            <FloorBikeRows elevation={floor.elevation} floorId={floor.id} />
            {/* 3-Side Half-Height Perimeter Walls (North, South & East; West entrance stays open) */}
            <group position={[0, floor.elevation, 0]}>
              {/* North (Back) Half Wall */}
              <mesh position={[0, 1.35, -24.75]} castShadow receiveShadow>
                <boxGeometry args={[98, 2.7, 0.55]} />
                <meshStandardMaterial color="#1E293B" roughness={0.62} metalness={0.22} />
              </mesh>
              <mesh position={[0, 2.76, -24.75]}>
                <boxGeometry args={[98.2, 0.16, 0.72]} />
                <meshStandardMaterial color="#F5C451" roughness={0.35} metalness={0.75} />
              </mesh>

              {/* South (Front) Half Wall */}
              <mesh position={[0, 1.35, 24.75]} castShadow receiveShadow>
                <boxGeometry args={[98, 2.7, 0.55]} />
                <meshStandardMaterial color="#1E293B" roughness={0.62} metalness={0.22} />
              </mesh>
              <mesh position={[0, 2.76, 24.75]}>
                <boxGeometry args={[98.2, 0.16, 0.72]} />
                <meshStandardMaterial color="#F5C451" roughness={0.35} metalness={0.75} />
              </mesh>

              {/* East (Right) Half Wall */}
              <mesh position={[48.75, 1.35, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.55, 2.7, 49.5]} />
                <meshStandardMaterial color="#1E293B" roughness={0.62} metalness={0.22} />
              </mesh>
              <mesh position={[48.75, 2.76, 0]}>
                <boxGeometry args={[0.72, 0.16, 49.8]} />
                <meshStandardMaterial color="#F5C451" roughness={0.35} metalness={0.75} />
              </mesh>
            </group>
            {/* Gold & Lime Architectural Rim Strip */}
            <mesh position={[0, floor.elevation + 0.06, 25.06]}>
              <boxGeometry args={[98, 0.16, 0.2]} />
              <meshStandardMaterial color={floor.accent} emissive={floor.accent} emissiveIntensity={1.8} />
            </mesh>
            <mesh position={[0, floor.elevation + 0.06, -25.06]}>
              <boxGeometry args={[98, 0.16, 0.2]} />
              <meshStandardMaterial color={floor.accent} emissive={floor.accent} emissiveIntensity={1.2} />
            </mesh>
            <Text position={[-42, floor.elevation + 1.65, 25.3]} fontSize={1.45} color="#F8D26A" anchorX="left">
              {`${floor.name.toUpperCase()} • ${floor.range}`}
            </Text>
            {flSlots.map((slot, i) => (
              <SlotBay
                key={slot.id}
                slot={slot}
                idx={i + floor.level * 100}
                selected={selectedSlotId === slot.id}
                onSelect={onSelectSlot}
              />
            ))}
          </group>
        );
      })}

      {activeFloor === 'ALL' && (
        <>
          <Pillars />
          <FloorRamp />
          {/* Rooftop Luxury Gold & Black Brand Sign */}
          <group position={[0, FLOOR_HEIGHT + 3.2, 25.25]}>
            <mesh>
              <boxGeometry args={[44, 3.8, 0.6]} />
              <meshStandardMaterial color="#0D0E12" metalness={0.72} roughness={0.24} />
            </mesh>
            <mesh position={[0, 1.92, 0.32]}>
              <boxGeometry args={[44.3, 0.16, 0.12]} />
              <meshStandardMaterial color="#F5C451" emissive="#F5C451" emissiveIntensity={2.2} />
            </mesh>
            <Text position={[0, 0, 0.34]} fontSize={2.0} color="#F8D26A" anchorX="center" anchorY="middle">
              VIP PARKING • 200 MODERN CARS
            </Text>
          </group>
        </>
      )}

      {/* Luxury Gold & Black Marble VIP Entrance Canopy */}
      {(activeFloor === 'ALL' || activeFloor === 'G') && (
        <>
          <LuxuryEntranceCanopy position={[-49.5, 0, 11.35]} />
          <BikeParkingZone3D position={[-66, -0.2, -14]} />
        </>
      )}

      {/* Optional Controlled Sports Car */}
      {carControlEnabled && (
        <ControlledCar
          activeFloor={activeFloor}
          controlsRef={controlsRef}
          carStateRef={carStateRef}
          onTelemetry={onTelemetry}
        />
      )}

      <CameraController
        mode={cameraMode}
        activeFloor={activeFloor}
        carControlEnabled={carControlEnabled}
        carStateRef={carStateRef}
      />
    </>
  );
}

export default function ParkingBuilding3D({
  slots = [],
  selectedSlotId = null,
  onSelectSlot,
  activeFloor = 'ALL',
  cameraMode = 'overview',
  carControlEnabled = false,
  controlsRef = null,
  onTelemetry = null,
  className = 'w-full h-full',
}) {
  return (
    <div className={className}>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [-78, 36, 76], fov: 46, near: 0.4, far: 380 }}
        gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <SceneContent
          slots={slots}
          selectedSlotId={selectedSlotId}
          onSelectSlot={onSelectSlot}
          activeFloor={activeFloor}
          cameraMode={cameraMode}
          carControlEnabled={carControlEnabled}
          controlsRef={controlsRef}
          onTelemetry={onTelemetry}
        />
      </Canvas>
    </div>
  );
}
