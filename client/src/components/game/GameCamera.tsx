import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useRacing } from "../../lib/stores/useRacing";

export function GameCamera() {
  const { camera } = useThree();
  const { playerPosition } = useRacing();
  const cameraOffset = useRef(new THREE.Vector3(0, 15, 20));
  const lookAtOffset = useRef(new THREE.Vector3(0, 0, 0));
  
  useFrame(() => {
    if (!playerPosition) return;
    
    // Follow camera that stays behind and above the player
    const targetPosition = playerPosition.clone().add(cameraOffset.current);
    const lookAtPosition = playerPosition.clone().add(lookAtOffset.current);
    
    // Smooth camera movement
    camera.position.lerp(targetPosition, 0.05);
    
    // Look at player position
    const direction = new THREE.Vector3()
      .subVectors(lookAtPosition, camera.position)
      .normalize();
    
    const targetQuaternion = new THREE.Quaternion();
    const targetMatrix = new THREE.Matrix4().lookAt(
      camera.position,
      lookAtPosition,
      new THREE.Vector3(0, 1, 0)
    );
    targetQuaternion.setFromRotationMatrix(targetMatrix);
    camera.quaternion.slerp(targetQuaternion, 0.05);
  });
  
  return null;
}