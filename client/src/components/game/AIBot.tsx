import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RobotRacer } from "./RobotRacer";
import { useRacing } from "../../lib/stores/useRacing";
import { getTrackWaypoints } from "../../lib/gameUtils";

interface AIBotProps {
  botId: number;
  startPosition: THREE.Vector3;
  color: string;
}

export function AIBot({ botId, startPosition, color }: AIBotProps) {
  const groupRef = useRef<THREE.Group>(null);
  const currentWaypointIndex = useRef(0);
  const speed = useRef(0.15 + Math.random() * 0.1); // Random speed variation
  const maxSpeed = useRef(speed.current);
  const waypoints = getTrackWaypoints();
  
  const { updateBotPosition, checkLapCompletion } = useRacing();
  
  // Initialize position
  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.copy(startPosition);
      // Find nearest waypoint to start position
      let nearestIndex = 0;
      let nearestDistance = Infinity;
      waypoints.forEach((waypoint: THREE.Vector3, index: number) => {
        const distance = startPosition.distanceTo(waypoint);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });
      currentWaypointIndex.current = nearestIndex;
    }
  }, [startPosition, waypoints]);
  
  useFrame(() => {
    if (!groupRef.current) return;
    
    const group = groupRef.current;
    const targetWaypoint = waypoints[currentWaypointIndex.current];
    
    if (!targetWaypoint) return;
    
    // Calculate direction to target waypoint
    const direction = new THREE.Vector3()
      .subVectors(targetWaypoint, group.position)
      .normalize();
    
    // Add some randomness to make AI less perfect
    const randomOffset = new THREE.Vector3(
      (Math.random() - 0.5) * 0.1,
      0,
      (Math.random() - 0.5) * 0.1
    );
    direction.add(randomOffset).normalize();
    
    // Rotate towards target
    const targetQuaternion = new THREE.Quaternion();
    const targetMatrix = new THREE.Matrix4().lookAt(
      group.position,
      group.position.clone().add(direction),
      new THREE.Vector3(0, 1, 0)
    );
    targetQuaternion.setFromRotationMatrix(targetMatrix);
    group.quaternion.slerp(targetQuaternion, 0.05);
    
    // Move forward
    const moveDirection = new THREE.Vector3(0, 0, -1);
    moveDirection.applyQuaternion(group.quaternion);
    
    // Vary speed based on turns (slow down for sharp turns)
    const angleDifference = group.quaternion.angleTo(targetQuaternion);
    const speedMultiplier = Math.max(0.5, 1 - angleDifference * 2);
    speed.current = maxSpeed.current * speedMultiplier;
    
    group.position.add(moveDirection.multiplyScalar(speed.current));
    
    // Check if reached waypoint
    const distanceToWaypoint = group.position.distanceTo(targetWaypoint);
    if (distanceToWaypoint < 3) {
      currentWaypointIndex.current = (currentWaypointIndex.current + 1) % waypoints.length;
    }
    
    // Keep bot above ground
    group.position.y = 0.5;
    
    // Simple collision avoidance with track boundaries
    const distanceFromCenter = Math.sqrt(group.position.x ** 2 + group.position.z ** 2);
    if (distanceFromCenter > 30) {
      // Push back towards center
      const centerDirection = new THREE.Vector3(-group.position.x, 0, -group.position.z).normalize();
      group.position.add(centerDirection.multiplyScalar(0.5));
    } else if (distanceFromCenter < 20) {
      // Push away from center
      const centerDirection = new THREE.Vector3(group.position.x, 0, group.position.z).normalize();
      group.position.add(centerDirection.multiplyScalar(0.5));
    }
    
    // Update racing state
    updateBotPosition(botId, group.position.clone());
    checkLapCompletion(botId + 1, group.position); // Bot IDs start from 1
  });
  
  return (
    <group ref={groupRef}>
      <RobotRacer 
        position={new THREE.Vector3(0, 0, 0)} 
        color={color} 
      />
    </group>
  );
}