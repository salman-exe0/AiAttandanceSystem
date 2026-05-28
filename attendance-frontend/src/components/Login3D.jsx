import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { TorusKnot, MeshDistortMaterial, Stars } from '@react-three/drei';
import * as THREE from 'three';

const Vortex = () => {
  const meshRef = useRef(null);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.z -= delta * 0.5;
      meshRef.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.2;
      meshRef.current.rotation.y = Math.cos(state.clock.getElapsedTime() * 0.5) * 0.2;
    }
  });

  return (
    <group ref={meshRef}>
      <TorusKnot args={[4, 1.2, 200, 32]} scale={1.2}>
        <MeshDistortMaterial 
          color="#00D2FF" 
          emissive="#004e66"
          emissiveIntensity={1.5}
          distort={0.3} 
          speed={3} 
          wireframe={true}
          transparent
          opacity={0.4}
        />
      </TorusKnot>
      <TorusKnot args={[3.8, 1, 100, 16]}>
        <meshBasicMaterial color="#00E676" wireframe transparent opacity={0.15} />
      </TorusKnot>
    </group>
  );
};

export default function Login3D() {
  return (
    <div className="w-full h-full absolute inset-0 z-0 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 15], fov: 50 }}>
        <ambientLight intensity={0.2} />
        <directionalLight position={[10, 10, 5]} intensity={2} color="#00D2FF" />
        <directionalLight position={[-10, -10, -5]} intensity={1.5} color="#00E676" />
        
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={1} fade speed={2} />
        
        <Vortex />
      </Canvas>
    </div>
  );
}
