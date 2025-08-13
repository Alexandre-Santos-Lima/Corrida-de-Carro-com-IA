import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { RobotRacer } from "./RobotRacer";
import { useRacing } from "../../lib/stores/useRacing";
import { useAudio } from "../../lib/stores/useAudio";

enum Controls {
  forward = 'forward',
  backward = 'backward',
  left = 'left',
  right = 'right',
  brake = 'brake'
}

export function Player() {
  const groupRef = useRef<THREE.Group>(null);
  const velocity = useRef(new THREE.Vector3());
  const speed = useRef(0);
  const maxSpeed = 0.3;
  const acceleration = 0.01;
  const friction = 0.98;
  const turnSpeed = 0.05;
  
  const { updatePlayerPosition, checkLapCompletion } = useRacing();
  const { playHit } = useAudio();
  const [, getKeys] = useKeyboardControls();
  
  // Track boundaries
  const trackInnerRadius = 19;
  const trackOuterRadius = 31;
  
  useFrame(() => {
    if (!groupRef.current) return;
    
    const keys = getKeys() as Record<Controls, boolean>;
    const group = groupRef.current;
    
    // Handle input
    let targetSpeed = 0;
    let turning = 0;
    
    if (keys.forward) {
      targetSpeed = maxSpeed;
    } else if (keys.backward) {
      targetSpeed = -maxSpeed * 0.5;
    }
    
    if (keys.brake) {
      targetSpeed *= 0.3;
    }
    
    if (keys.left) {
      turning = -turnSpeed;
    }
    if (keys.right) {
      turning = turnSpeed;
    }
    
    // Update speed
    if (targetSpeed !== 0) {
      speed.current = THREE.MathUtils.lerp(speed.current, targetSpeed, acceleration);
    } else {
      speed.current *= friction;
    }
    
    // Apply turning (only when moving)
    if (Math.abs(speed.current) > 0.01 && turning !== 0) {
      group.rotateY(turning * Math.abs(speed.current) / maxSpeed);
    }
    
    // Move forward based on rotation
    const direction = new THREE.Vector3(0, 0, -1);
    direction.applyQuaternion(group.quaternion);
    velocity.current.copy(direction).multiplyScalar(speed.current);
    
    // Apply velocity
    group.position.add(velocity.current);
    
    // Collision detection with track boundaries
    const distanceFromCenter = Math.sqrt(group.position.x ** 2 + group.position.z ** 2);
    
    if (distanceFromCenter > trackOuterRadius - 2 || distanceFromCenter < trackInnerRadius + 2) {
      // Bounce back
      const normalizedPos = new THREE.Vector3(group.position.x, 0, group.position.z).normalize();
      if (distanceFromCenter > trackOuterRadius - 2) {
        group.position.copy(normalizedPos.multiplyScalar(trackOuterRadius - 2));
      } else {
        group.position.copy(normalizedPos.multiplyScalar(trackInnerRadius + 2));
      }
      speed.current *= 0.5; // Reduce speed on collision
      playHit(); // Play collision sound
    }
    
    // Keep player above ground
    group.position.y = 0.5;
    
    // Update racing state
    updatePlayerPosition(group.position.clone());
    checkLapCompletion(0, group.position); // Player is racer 0
  });
  
  return (
    <group ref={groupRef} position={[25, 0.5, 0]}>
      <RobotRacer 
        position={new THREE.Vector3(0, 0, 0)} 
        color="#ffaa00" 
        scale={1.2}
      />
    </group>
  );
}