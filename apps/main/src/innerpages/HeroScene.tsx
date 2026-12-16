import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
    Environment,
    Lightformer,
    Float,
    MeshTransmissionMaterial
} from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";

function Sculpture({ coral = false }: { coral?: boolean }) {
    const mesh = useRef<THREE.Mesh>(null);
    const reducedMotion = useReducedMotion();

    useFrame((state, delta) => {
        if (!mesh.current || reducedMotion) return;

        mesh.current.rotation.x += delta * 0.15;
        mesh.current.rotation.y += delta * 0.22;

        mesh.current.position.x = THREE.MathUtils.lerp(
            mesh.current.position.x,
            state.pointer.x * 0.25,
            0.04
        );

        mesh.current.position.y = THREE.MathUtils.lerp(
            mesh.current.position.y,
            state.pointer.y * 0.2,
            0.04
        );
    });

    return (
        <Float
            speed={reducedMotion ? 0 : 1.5}
            rotationIntensity={0.35}
            floatIntensity={0.65}
        >
            <mesh ref={mesh} rotation={[0.4, 0.2, 0.3]}>
                {coral ? (
                    <torusGeometry args={[0.95, 0.36, 48, 100]} />
                ) : (
                    <torusKnotGeometry args={[0.8, 0.29, 160, 24, 2, 3]} />
                )}

                {coral ? (
                    <MeshTransmissionMaterial
                        color="#F05658"
                        transmission={0.95}
                        thickness={0.8}
                        roughness={0.12}
                        ior={1.45}
                        chromaticAberration={0.035}
                        samples={4}
                        resolution={256}
                    />
                ) : (
                    <meshPhysicalMaterial
                        color="#6A0DAD"
                        metalness={0.9}
                        roughness={0.16}
                        clearcoat={1}
                        clearcoatRoughness={0.1}
                        iridescence={0.65}
                        iridescenceIOR={1.4}
                        envMapIntensity={1.8}
                    />
                )}
            </mesh>
        </Float>
    );
}

export default function HeroScene({
    coral = false
}: {
    coral?: boolean;
}) {
    const reducedMotion = useReducedMotion();

    return (
        <Canvas
            dpr={[1, 1.5]}
            camera={{ position: [0, 0, 5.5], fov: 40 }}
            gl={{ alpha: true, antialias: true }}
            frameloop={reducedMotion ? "demand" : "always"}
        >
            <ambientLight intensity={0.7} />

            <directionalLight
                position={[3, 5, 5]}
                intensity={2}
            />

            <Environment resolution={128}>
                <Lightformer
                    intensity={4}
                    position={[0, 5, -2]}
                    rotation={[Math.PI / 2, 0, 0]}
                    scale={[8, 4, 1]}
                />
                <Lightformer
                    intensity={3}
                    position={[-5, 0, 2]}
                    rotation={[0, Math.PI / 2, 0]}
                    scale={[5, 3, 1]}
                />
                <Lightformer
                    intensity={2}
                    position={[5, 1, 0]}
                    rotation={[0, -Math.PI / 2, 0]}
                    color={coral ? "#ffc3cb" : "#d9b5ff"}
                    scale={[4, 5, 1]}
                />
                <Lightformer
                    intensity={2}
                    position={[0, -4, 0]}
                    rotation={[-Math.PI / 2, 0, 0]}
                    scale={[6, 6, 1]}
                />
            </Environment>

            <Sculpture coral={coral} />
        </Canvas>
    );
}
