import * as THREE from "three";

// Generate waypoints for AI navigation around the circular track
export function getTrackWaypoints(): THREE.Vector3[] {
  const waypoints: THREE.Vector3[] = [];
  const trackRadius = 25;
  const numWaypoints = 32;
  
  for (let i = 0; i < numWaypoints; i++) {
    const angle = (i / numWaypoints) * Math.PI * 2;
    waypoints.push(new THREE.Vector3(
      Math.cos(angle) * trackRadius,
      0,
      Math.sin(angle) * trackRadius
    ));
  }
  
  return waypoints;
}

// Check collision between two objects (simple sphere collision)
export function checkCollision(
  pos1: THREE.Vector3, 
  pos2: THREE.Vector3, 
  radius1: number = 1, 
  radius2: number = 1
): boolean {
  const distance = pos1.distanceTo(pos2);
  return distance < (radius1 + radius2);
}

// Calculate track progress (0 to 1) based on position
export function calculateTrackProgress(position: THREE.Vector3): number {
  const angle = Math.atan2(position.z, position.x);
  const normalizedAngle = angle < 0 ? angle + 2 * Math.PI : angle;
  return normalizedAngle / (2 * Math.PI);
}

// Clamp a value between min and max
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// Linear interpolation
export function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor;
}

// Random number between min and max
export function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

// Convert degrees to radians
export function degToRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

// Convert radians to degrees
export function radToDeg(radians: number): number {
  return radians * (180 / Math.PI);
}