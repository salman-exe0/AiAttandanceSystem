import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const WaveGrid = () => {
  const pointsRef = useRef(null);
  const count = 100;
  const size = 50;

  const [positions, phases] = useMemo(() => {
    const pos = new Float32Array(count * count * 3);
    const ph = new Float32Array(count * count);
    let i = 0;
    for (let x = 0; x < count; x++) {
      for (let z = 0; z < count; z++) {
        pos[i * 3] = (x / count - 0.5) * size;
        pos[i * 3 + 1] = 0; // y will be animated
        pos[i * 3 + 2] = (z / count - 0.5) * size;
        ph[i] = Math.random() * Math.PI * 2;
        i++;
      }
    }
    return [pos, ph];
  }, [count, size]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.getElapsedTime();
    const positions = pointsRef.current.geometry.attributes.position.array;
    
    let i = 0;
    for (let x = 0; x < count; x++) {
      for (let z = 0; z < count; z++) {
        const px = (x / count - 0.5) * size;
        const pz = (z / count - 0.5) * size;
        
        // Complex wave function
        const y = Math.sin(px * 0.5 + time) * 1.5 + Math.cos(pz * 0.4 + time * 0.8) * 1.5;
        
        positions[i * 3 + 1] = y - 5; // offset downwards
        i++;
      }
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    
    // Parallax
    const targetX = (state.pointer.x * Math.PI) / 10;
    const targetY = (state.pointer.y * Math.PI) / 10;
    pointsRef.current.rotation.y = THREE.MathUtils.lerp(pointsRef.current.rotation.y, targetX, 0.05);
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(pointsRef.current.rotation.x, -targetY, 0.05);
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#00D2FF" size={0.05} transparent opacity={0.6} blending={THREE.AdditiveBlending} />
    </points>
  );
};

export default function Dashboard3D() {
  return (
    <div className="w-full h-full absolute inset-0 z-0 pointer-events-none">
      <Canvas camera={{ position: [0, 2, 10], fov: 60 }}>
        <fog attach="fog" args={['#0d1117', 5, 25]} />
        <WaveGrid />
      </Canvas>
    </div>
  );
}
