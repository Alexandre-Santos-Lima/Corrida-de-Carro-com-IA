import { useRef } from "react";
import * as THREE from "three";

export function RaceTrack() {
  const groupRef = useRef<THREE.Group>(null);

  return (
    <group ref={groupRef}>
      {/* Ground (grass) */}
      <mesh receiveShadow position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#4a7c59" />
      </mesh>
      
      {/* Race track (outer ring) */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[20, 30, 32]} />
        <meshStandardMaterial color="#2c3e50" />
      </mesh>
      
      {/* Inner grass island */}
      <mesh receiveShadow position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[20, 32]} />
        <meshStandardMaterial color="#4a7c59" />
      </mesh>
      
      {/* Track barriers (outer) */}
      {Array.from({ length: 32 }, (_, index) => {
        const outerRadius = 31;
        const angle = (index / 32) * Math.PI * 2;
        const barrierPos = new THREE.Vector3(
          Math.cos(angle) * outerRadius,
          0.5,
          Math.sin(angle) * outerRadius
        );
        
        return (
          <mesh key={`outer-${index}`} castShadow receiveShadow position={barrierPos}>
            <boxGeometry args={[1, 1, 0.5]} />
            <meshStandardMaterial color="#e74c3c" />
          </mesh>
        );
      })}
      
      {/* Track barriers (inner) */}
      {Array.from({ length: 32 }, (_, index) => {
        const innerRadius = 19;
        const angle = (index / 32) * Math.PI * 2;
        const barrierPos = new THREE.Vector3(
          Math.cos(angle) * innerRadius,
          0.5,
          Math.sin(angle) * innerRadius
        );
        
        return (
          <mesh key={`inner-${index}`} castShadow receiveShadow position={barrierPos}>
            <boxGeometry args={[1, 1, 0.5]} />
            <meshStandardMaterial color="#e74c3c" />
          </mesh>
        );
      })}
      
      {/* Start/Finish line */}
      <mesh receiveShadow position={[25, 0.01, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
        <planeGeometry args={[10, 2]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.8} />
      </mesh>
      
      {/* Checkered pattern for finish line */}
      {[-2, -1, 0, 1, 2].map((z, zIndex) => (
        [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((x, xIndex) => (
          <mesh key={`checker-${zIndex}-${xIndex}`} receiveShadow position={[25, 0.02, z + x * 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.5, 0.5]} />
            <meshStandardMaterial color={(zIndex + xIndex) % 2 === 0 ? "#000000" : "#ffffff"} />
          </mesh>
        ))
      ))}
    </group>
  );
}