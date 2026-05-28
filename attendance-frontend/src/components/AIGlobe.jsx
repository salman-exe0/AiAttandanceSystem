import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Icosahedron, MeshDistortMaterial, Stars, Float } from '@react-three/drei';
import * as THREE from 'three';

const AICore = () => {
  const meshRef = useRef(null);
  const wireframeRef = useRef(null);
  const groupRef = useRef(null);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.2;
      meshRef.current.rotation.x += delta * 0.1;
    }
    if (wireframeRef.current) {
      wireframeRef.current.rotation.y -= delta * 0.1;
      wireframeRef.current.rotation.z += delta * 0.05;
    }
    
    // Parallax effect based on mouse pointer
    // state.pointer is x,y normalized between -1 and 1
    const targetX = (state.pointer.x * Math.PI) / 4;
    const targetY = (state.pointer.y * Math.PI) / 4;
    
    if (groupRef.current) {
      // Smoothly interpolate group rotation towards target
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetX, 0.05);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, -targetY, 0.05);
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        {/* Solid Distorted Core */}
        <Icosahedron ref={meshRef} args={[2.5, 3]} scale={1}>
          <MeshDistortMaterial 
            color="#00D2FF" 
            emissive="#004e66"
            emissiveIntensity={2}
            distort={0.4} 
            speed={2} 
            roughness={0.2}
            metalness={0.8}
            transparent
            opacity={0.85}
          />
        </Icosahedron>

        {/* Outer Wireframe Cage */}
        <Icosahedron ref={wireframeRef} args={[3.2, 2]}>
          <meshBasicMaterial color="#00E676" wireframe transparent opacity={0.3} />
        </Icosahedron>
      </Float>
    </group>
  );
};

export default function AIGeometry() {
  return (
    <div className="w-full h-full absolute inset-0 z-0 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 10], fov: 45 }} dpr={[1, 2]}>
        {/* Beautiful Ambient & Directed Lighting */}
        <ambientLight intensity={0.2} />
        <directionalLight position={[10, 10, 5]} intensity={2} color="#00D2FF" />
        <directionalLight position={[-10, -10, -5]} intensity={1.5} color="#00E676" />
        <pointLight position={[0, 0, 0]} intensity={2} color="#ffffff" distance={5} />
        
        {/* Dense Galaxy Particle Field */}
        <Stars radius={50} depth={50} count={3000} factor={4} saturation={1} fade speed={1} />
        
        <AICore />
      </Canvas>
    </div>
  );
}
