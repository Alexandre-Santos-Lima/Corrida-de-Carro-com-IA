import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useState, useRef } from "react";
import { KeyboardControls, useKeyboardControls } from "@react-three/drei";
import "@fontsource/inter";
import * as THREE from "three";

// Game states
enum GameState {
  MENU = 'menu',
  RACING = 'racing',
  FINISHED = 'finished'
}

// Available car colors
const CAR_COLORS = [
  { name: 'Laranja', color: '#ffaa00' },
  { name: 'Vermelho', color: '#ff4444' },
  { name: 'Verde', color: '#44ff44' },
  { name: 'Azul', color: '#4444ff' },
  { name: 'Roxo', color: '#aa44ff' },
  { name: 'Rosa', color: '#ff44aa' },
  { name: 'Amarelo', color: '#ffff44' },
  { name: 'Ciano', color: '#44ffff' }
];

// Define control keys for the racing game
enum Controls {
  forward = 'forward',
  backward = 'backward',
  left = 'left',
  right = 'right',
  brake = 'brake'
}

const controls = [
  { name: Controls.forward, keys: ["KeyW", "ArrowUp"] },
  { name: Controls.backward, keys: ["KeyS", "ArrowDown"] },
  { name: Controls.left, keys: ["KeyA", "ArrowLeft"] },
  { name: Controls.right, keys: ["KeyD", "ArrowRight"] },
  { name: Controls.brake, keys: ["Space"] },
];

// Simple Robot Component
function RobotRacer({ position, color, scale = 1 }: { position: THREE.Vector3; color: string; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      {/* Robot Body */}
      <mesh castShadow receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[1.5, 0.8, 2]} />
        <meshStandardMaterial color={color} />
      </mesh>
      
      {/* Robot Head */}
      <mesh castShadow receiveShadow position={[0, 0.6, 0.2]}>
        <boxGeometry args={[0.8, 0.8, 0.8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      
      {/* Robot Eyes */}
      <mesh castShadow receiveShadow position={[-0.2, 0.7, 0.6]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh castShadow receiveShadow position={[0.2, 0.7, 0.6]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      
      {/* Eye pupils */}
      <mesh castShadow receiveShadow position={[-0.2, 0.7, 0.65]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
      <mesh castShadow receiveShadow position={[0.2, 0.7, 0.65]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
      
      {/* Wheels */}
      <mesh castShadow receiveShadow position={[-0.8, -0.6, 0.8]}>
        <cylinderGeometry args={[0.3, 0.3, 0.2, 12]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
      <mesh castShadow receiveShadow position={[0.8, -0.6, 0.8]}>
        <cylinderGeometry args={[0.3, 0.3, 0.2, 12]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
      <mesh castShadow receiveShadow position={[-0.8, -0.6, -0.8]}>
        <cylinderGeometry args={[0.3, 0.3, 0.2, 12]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
      <mesh castShadow receiveShadow position={[0.8, -0.6, -0.8]}>
        <cylinderGeometry args={[0.3, 0.3, 0.2, 12]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
    </group>
  );
}

// Race Track Component
function RaceTrack() {
  return (
    <group>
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
        const barrierPos = [
          Math.cos(angle) * outerRadius,
          0.5,
          Math.sin(angle) * outerRadius
        ] as [number, number, number];
        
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
        const barrierPos = [
          Math.cos(angle) * innerRadius,
          0.5,
          Math.sin(angle) * innerRadius
        ] as [number, number, number];
        
        return (
          <mesh key={`inner-${index}`} castShadow receiveShadow position={barrierPos}>
            <boxGeometry args={[1, 1, 0.5]} />
            <meshStandardMaterial color="#e74c3c" />
          </mesh>
        );
      })}
      
      {/* Start/Finish line */}
      <mesh receiveShadow position={[25, 0.01, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
        <planeGeometry args={[10, 3]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.9} />
      </mesh>
      
      {/* Checkered pattern for finish line */}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={`checker-${i}`} receiveShadow position={[25, 0.02, -3.5 + i]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
          <planeGeometry args={[1, 0.8]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#000000" : "#ffffff"} />
        </mesh>
      ))}
      
      {/* Finish line posts */}
      <mesh castShadow receiveShadow position={[25, 1.5, 5]}>
        <cylinderGeometry args={[0.1, 0.1, 3, 8]} />
        <meshStandardMaterial color="#ff0000" />
      </mesh>
      <mesh castShadow receiveShadow position={[25, 1.5, -5]}>
        <cylinderGeometry args={[0.1, 0.1, 3, 8]} />
        <meshStandardMaterial color="#ff0000" />
      </mesh>
    </group>
  );
}

// Shared player position for camera to follow
const playerPositionRef = { current: new THREE.Vector3(25, 0.5, 0) };

// Race state for lap tracking
const raceState = {
  currentLap: 1,
  totalLaps: 3,
  lastFinishLinePass: 0,
  raceCompleted: false,
  lapTimes: [] as number[],
  raceStartTime: Date.now()
};

// Ranking system for all racers
interface Racer {
  id: number;
  name: string;
  color: string;
  position: THREE.Vector3;
  currentLap: number;
  lapProgress: number; // 0-1 progress around current lap
  isFinished: boolean;
  finishTime?: number;
}

// Global game state
let currentGameState = GameState.MENU;
let selectedPlayerColor = CAR_COLORS[0].color;

const racers: Racer[] = [
  { id: 0, name: "Você", color: selectedPlayerColor, position: new THREE.Vector3(25, 0.5, 0), currentLap: 1, lapProgress: 0, isFinished: false },
  { id: 1, name: "Bot Vermelho", color: "#ff4444", position: new THREE.Vector3(23, 0.5, -2), currentLap: 1, lapProgress: 0, isFinished: false },
  { id: 2, name: "Bot Verde", color: "#44ff44", position: new THREE.Vector3(27, 0.5, -2), currentLap: 1, lapProgress: 0, isFinished: false },
  { id: 3, name: "Bot Azul", color: "#4444ff", position: new THREE.Vector3(25, 0.5, -4), currentLap: 1, lapProgress: 0, isFinished: false }
];

// Function to calculate lap progress (0-1) based on position around the track
function calculateLapProgress(position: THREE.Vector3): number {
  const angle = Math.atan2(position.z, position.x);
  const normalizedAngle = angle < 0 ? angle + 2 * Math.PI : angle;
  return normalizedAngle / (2 * Math.PI);
}

// Function to get current rankings
function getCurrentRankings(): Racer[] {
  return [...racers].sort((a, b) => {
    // First sort by lap number (higher is better)
    if (a.currentLap !== b.currentLap) {
      return b.currentLap - a.currentLap;
    }
    // Then by progress in current lap (higher is better)
    return b.lapProgress - a.lapProgress;
  });
}

// Player Component
function Player({ playerColor }: { playerColor: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const velocity = useRef(new THREE.Vector3());
  const speed = useRef(0);
  const maxSpeed = 0.3;
  const acceleration = 0.01;
  const friction = 0.98;
  const turnSpeed = 0.05;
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
    }
    
    // Keep player above ground
    group.position.y = 0.5;
    
    // Update shared position for camera
    playerPositionRef.current.copy(group.position);
    
    // Update player racer data
    const playerRacer = racers[0];
    playerRacer.position.copy(group.position);
    playerRacer.lapProgress = calculateLapProgress(group.position);
    playerRacer.currentLap = raceState.currentLap;
    
    // Check for finish line crossing (lap completion)
    const finishLineX = 25;
    const tolerance = 1.5;
    const currentTime = Date.now();
    
    if (Math.abs(group.position.x - finishLineX) < tolerance && 
        Math.abs(group.position.z) < 5 && 
        currentTime - raceState.lastFinishLinePass > 3000) { // 3 second cooldown
      
      if (raceState.currentLap <= raceState.totalLaps) {
        const lapTime = currentTime - raceState.raceStartTime - raceState.lapTimes.reduce((a, b) => a + b, 0);
        
        // Only count as lap completion if it's not the first pass
        if (raceState.lastFinishLinePass > 0) {
          raceState.lapTimes.push(lapTime);
          raceState.currentLap++;
        }
        
        raceState.lastFinishLinePass = currentTime;
        
        if (raceState.currentLap > raceState.totalLaps) {
          raceState.raceCompleted = true;
          playerRacer.isFinished = true;
          playerRacer.finishTime = currentTime - raceState.raceStartTime;
        }
      }
    }
  });
  
  return (
    <group ref={groupRef} position={[25, 0.5, 0]} rotation={[0, Math.PI, 0]}>
      <RobotRacer 
        position={new THREE.Vector3(0, 0, 0)} 
        color={playerColor} 
        scale={1.2}
      />
    </group>
  );
}

// AI Bot Component
function AIBot({ botId, startPosition, color }: { botId: number; startPosition: THREE.Vector3; color: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const currentWaypointIndex = useRef(0);
  const speed = useRef(0.15 + Math.random() * 0.1); // Random speed variation
  const maxSpeed = useRef(speed.current);
  const botLapCount = useRef(1);
  const lastFinishLinePass = useRef(0);
  
  // Generate waypoints for AI navigation around the circular track
  const waypoints = Array.from({ length: 32 }, (_, i) => {
    const trackRadius = 25;
    const angle = (i / 32) * Math.PI * 2;
    return new THREE.Vector3(
      Math.cos(angle) * trackRadius,
      0,
      Math.sin(angle) * trackRadius
    );
  });
  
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
    
    // Update bot racer data
    const botRacer = racers[botId];
    if (botRacer) {
      botRacer.position.copy(group.position);
      botRacer.lapProgress = calculateLapProgress(group.position);
      botRacer.currentLap = botLapCount.current;
    }
    
    // Check for bot finish line crossing
    const finishLineX = 25;
    const tolerance = 1.5;
    const currentTime = Date.now();
    
    if (Math.abs(group.position.x - finishLineX) < tolerance && 
        Math.abs(group.position.z) < 5 && 
        currentTime - lastFinishLinePass.current > 3000) {
      
      if (botLapCount.current <= raceState.totalLaps) {
        if (lastFinishLinePass.current > 0) {
          botLapCount.current++;
        }
        lastFinishLinePass.current = currentTime;
        
        if (botLapCount.current > raceState.totalLaps && botRacer) {
          botRacer.isFinished = true;
          botRacer.finishTime = currentTime - raceState.raceStartTime;
        }
      }
    }
    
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

// Camera Controller that follows the player
function CameraController() {
  const { camera } = useThree();
  const idealCameraPosition = useRef(new THREE.Vector3());
  const idealLookAt = useRef(new THREE.Vector3());
  
  useFrame(() => {
    const playerPos = playerPositionRef.current;
    
    // Calculate ideal camera position (behind and above the player)
    const offset = new THREE.Vector3(0, 8, 12);
    idealCameraPosition.current.copy(playerPos).add(offset);
    
    // Look at position slightly ahead of player
    idealLookAt.current.copy(playerPos).add(new THREE.Vector3(0, 0, -3));
    
    // Smooth camera movement
    camera.position.lerp(idealCameraPosition.current, 0.05);
    camera.lookAt(idealLookAt.current);
  });
  
  return null;
}

// Menu Component
function StartMenu({ onStartRace, selectedColor, onColorChange }: { 
  onStartRace: () => void; 
  selectedColor: string; 
  onColorChange: (color: string) => void; 
}) {
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-blue-900 to-purple-900 flex items-center justify-center z-50">
      <div className="bg-black bg-opacity-80 text-white p-8 rounded-lg max-w-md w-full mx-4">
        <h1 className="text-4xl font-bold text-center mb-2">Corrida de Robôs</h1>
        <p className="text-center text-gray-300 mb-6">Escolha a cor do seu robô</p>
        
        {/* Color selection grid */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {CAR_COLORS.map((carColor) => (
            <button
              key={carColor.color}
              className={`w-12 h-12 rounded-full border-4 transition-all duration-200 hover:scale-110 ${
                selectedColor === carColor.color 
                  ? 'border-white shadow-lg scale-110' 
                  : 'border-gray-400 hover:border-white'
              }`}
              style={{ backgroundColor: carColor.color }}
              onClick={() => onColorChange(carColor.color)}
              title={carColor.name}
            />
          ))}
        </div>
        
        {/* Selected color name */}
        <div className="text-center mb-6">
          <p className="text-lg">
            Cor selecionada: <span className="font-bold">
              {CAR_COLORS.find(c => c.color === selectedColor)?.name}
            </span>
          </p>
        </div>
        
        {/* Game info */}
        <div className="bg-gray-800 p-4 rounded mb-6 text-sm">
          <h3 className="font-bold mb-2">Como Jogar:</h3>
          <ul className="space-y-1 text-gray-300">
            <li>• W/↑ - Acelerar</li>
            <li>• S/↓ - Ré</li>
            <li>• A/←, D/→ - Virar</li>
            <li>• Espaço - Freio</li>
          </ul>
          <p className="mt-3 text-gray-300">Complete 3 voltas para vencer!</p>
        </div>
        
        {/* Start button */}
        <button
          onClick={onStartRace}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg text-xl transition-colors duration-200"
        >
          Iniciar Corrida
        </button>
      </div>
    </div>
  );
}

// Simple UI Component
function GameUI() {
  const [, forceUpdate] = useState({});
  
  // Force re-render to update lap counter
  useEffect(() => {
    const interval = setInterval(() => {
      forceUpdate({});
    }, 100);
    return () => clearInterval(interval);
  }, []);
  
  const formatTime = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    const ms = Math.floor((milliseconds % 1000) / 10);
    return `${seconds}.${ms.toString().padStart(2, '0')}s`;
  };
  
  const currentRaceTime = Date.now() - raceState.raceStartTime;
  
  const rankings = getCurrentRankings();
  
  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Race Info */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white p-4 rounded-lg text-center pointer-events-auto">
        <div className="text-3xl font-bold mb-2">
          Volta {raceState.currentLap} / {raceState.totalLaps}
        </div>
        {raceState.raceCompleted ? (
          <div className="text-2xl text-green-400 font-bold">CORRIDA FINALIZADA!</div>
        ) : (
          <div className="text-lg">Tempo: {formatTime(currentRaceTime)}</div>
        )}
        {raceState.lapTimes.length > 0 && (
          <div className="text-sm mt-2">
            <div>Melhor volta: {formatTime(Math.min(...raceState.lapTimes))}</div>
            <div>Última volta: {formatTime(raceState.lapTimes[raceState.lapTimes.length - 1])}</div>
          </div>
        )}
      </div>
      
      {/* Ranking Panel */}
      <div className="absolute top-4 right-4 bg-black bg-opacity-75 text-white p-4 rounded-lg pointer-events-auto min-w-[200px]">
        <div className="text-xl font-bold mb-3 text-center">Ranking</div>
        {rankings.map((racer, index) => (
          <div key={racer.id} className="flex items-center justify-between mb-2 text-sm">
            <div className="flex items-center">
              <div className="text-lg font-bold mr-2">{index + 1}°</div>
              <div 
                className="w-3 h-3 rounded-full mr-2" 
                style={{ backgroundColor: racer.color }}
              ></div>
              <div className={racer.id === 0 ? "font-bold" : ""}>{racer.name}</div>
            </div>
            <div className="text-right">
              {racer.isFinished ? (
                <div className="text-green-400 font-bold">Finalizado</div>
              ) : (
                <div>
                  <div>Volta {racer.currentLap}</div>
                  <div className="text-xs text-gray-400">
                    {Math.round(racer.lapProgress * 100)}%
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {/* Controls help */}
      <div className="absolute bottom-4 left-4 bg-black bg-opacity-75 text-white p-4 rounded-lg text-sm pointer-events-auto">
        <div className="font-bold mb-1">Controles:</div>
        <div>W/↑ - Acelerar</div>
        <div>S/↓ - Ré</div>
        <div>A/←, D/→ - Virar</div>
        <div>Espaço - Freio</div>
      </div>
      
      {/* Title */}
      <div className="absolute top-4 left-4 bg-black bg-opacity-75 text-white p-4 rounded-lg pointer-events-auto">
        <div className="text-2xl font-bold mb-2">Corrida de Robôs</div>
        <div className="text-sm">Você (laranja) vs 3 Bots de IA</div>
        <div className="text-sm mt-1">3 Voltas para vencer!</div>
      </div>
      
      {/* Restart button when race is completed */}
      {raceState.raceCompleted && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black bg-opacity-90 text-white p-6 rounded-lg text-center pointer-events-auto">
          <div className="text-3xl font-bold mb-4 text-green-400">PARABÉNS!</div>
          <div className="text-xl mb-4">Você completou as 3 voltas!</div>
          <div className="text-lg mb-4">Tempo total: {formatTime(currentRaceTime)}</div>
          <button 
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            onClick={() => {
              // Reset to menu
              currentGameState = GameState.MENU;
              window.location.reload();
            }}
          >
            Correr Novamente
          </button>
        </div>
      )}
    </div>
  );
}

// Scene Component
function Scene({ playerColor }: { playerColor: string }) {
  return (
    <>
      {/* Camera Controller */}
      <CameraController />
      
      {/* Race Track */}
      <RaceTrack />
      
      {/* Player Robot */}
      <Player playerColor={playerColor} />
      
      {/* AI Bots - cada um em uma posição diferente na pista */}
      <AIBot botId={1} startPosition={new THREE.Vector3(23, 0.5, -2)} color="#ff4444" />
      <AIBot botId={2} startPosition={new THREE.Vector3(27, 0.5, -2)} color="#44ff44" />
      <AIBot botId={3} startPosition={new THREE.Vector3(25, 0.5, -4)} color="#4444ff" />
      
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[50, 50, 50]}
        intensity={1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={200}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
      />
      
      <color attach="background" args={["#87CEEB"]} />
    </>
  );
}

// Main App component
function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [playerColor, setPlayerColor] = useState<string>(CAR_COLORS[0].color);

  const handleStartRace = () => {
    // Update global state
    currentGameState = GameState.RACING;
    selectedPlayerColor = playerColor;
    racers[0].color = playerColor;
    
    // Reset race state
    raceState.currentLap = 1;
    raceState.raceCompleted = false;
    raceState.lapTimes = [];
    raceState.raceStartTime = Date.now();
    raceState.lastFinishLinePass = 0;
    
    // Reset all racers
    racers.forEach((racer, index) => {
      racer.currentLap = 1;
      racer.lapProgress = 0;
      racer.isFinished = false;
      racer.finishTime = undefined;
      if (index === 0) {
        racer.position.set(25, 0.5, 0);
      } else if (index === 1) {
        racer.position.set(23, 0.5, -2);
      } else if (index === 2) {
        racer.position.set(27, 0.5, -2);
      } else if (index === 3) {
        racer.position.set(25, 0.5, -4);
      }
    });
    
    setGameState(GameState.RACING);
  };

  const handleColorChange = (color: string) => {
    setPlayerColor(color);
  };

  if (gameState === GameState.MENU) {
    return (
      <>
        <div className="h-screen w-full bg-gradient-to-b from-sky-400 to-blue-600">
          <KeyboardControls map={controls}>
            <Canvas
              camera={{ position: [40, 25, 40], fov: 60 }}
              shadows
              gl={{ antialias: true, alpha: false }}
            >
              <Suspense fallback={null}>
                <RaceTrack />
                <ambientLight intensity={0.6} />
                <directionalLight 
                  position={[10, 10, 10]} 
                  intensity={1.5} 
                  castShadow 
                  shadow-mapSize-width={2048}
                  shadow-mapSize-height={2048}
                  shadow-camera-far={50}
                  shadow-camera-left={-20}
                  shadow-camera-right={20}
                  shadow-camera-top={20}
                  shadow-camera-bottom={-20}
                />
                <color attach="background" args={["#87CEEB"]} />
              </Suspense>
            </Canvas>
          </KeyboardControls>
        </div>
        <StartMenu 
          onStartRace={handleStartRace} 
          selectedColor={playerColor}
          onColorChange={handleColorChange}
        />
      </>
    );
  }

  return (
    <div className="h-screen w-full bg-gradient-to-b from-sky-400 to-blue-600">
      <KeyboardControls map={controls}>
        <Canvas
          camera={{ position: [40, 25, 40], fov: 60 }}
          shadows
          gl={{ antialias: true, alpha: false }}
        >
          <Suspense fallback={null}>
            <Scene playerColor={playerColor} />
          </Suspense>
        </Canvas>
        <GameUI />
      </KeyboardControls>
    </div>
  );
}

export default App;
