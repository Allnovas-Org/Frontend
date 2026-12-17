import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

function Sculpture() {
  const group = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.32;
    group.current.rotation.x =
      Math.sin(state.clock.elapsedTime * 0.5) * 0.25;
  });

  return (
    <Float speed={1.8} rotationIntensity={0.3} floatIntensity={0.7}>
      <group ref={group}>
        <mesh rotation={[0.3, 0, -0.4]}>
          <torusKnotGeometry args={[1, 0.29, 160, 24, 2, 3]} />
          <meshPhysicalMaterial
            color="#9145d4"
            metalness={0.65}
            roughness={0.22}
            clearcoat={1}
            iridescence={0.7}
          />
        </mesh>

        <mesh rotation={[1.2, 0.5, 0.5]}>
          <torusGeometry args={[1.85, 0.045, 16, 100]} />
          <meshStandardMaterial
            color="#F05658"
            metalness={0.4}
            roughness={0.25}
            emissive="#F05658"
            emissiveIntensity={0.35}
          />
        </mesh>

        {Array.from({ length: 12 }, (_, i) => (
          <mesh
            key={i}
            position={[
              Math.cos(i * Math.PI / 6) * 2.1,
              Math.sin(i * Math.PI / 6) * 1.6,
              Math.sin(i * 1.7) * 0.8,
            ]}
          >
            <sphereGeometry args={[i % 3 === 0 ? 0.085 : 0.035, 16, 16]} />
            <meshStandardMaterial
              color={i % 2 ? "#F05658" : "#D9B5FF"}
              emissive={i % 2 ? "#F05658" : "#B87CFF"}
              emissiveIntensity={0.6}
            />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

export default function MarketplaceScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 6.8], fov: 42 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true }}
      fallback={null}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 4]} intensity={3} color="#E9C5FF" />
      <pointLight position={[-3, -1, 3]} intensity={18} color="#F05658" />
      <pointLight position={[2, 0, -3]} intensity={20} color="#9D55FF" />
      <Sculpture />
    </Canvas>
  );
}
