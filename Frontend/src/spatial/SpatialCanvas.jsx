// Frontend/src/spatial/SpatialCanvas.jsx
import React, { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Grid } from '@react-three/drei';
import * as THREE from 'three';

// Procedural material resolver based on custom spatial schema
function resolveMaterial(obj, isSelected) {
  const color = isSelected ? '#38bdf8' : obj.color;
  const emissiveColor = obj.emissiveColor || obj.color;
  const emissiveIntensity = obj.emissiveIntensity || 0.0;
  const opacity = obj.opacity !== undefined ? obj.opacity : 1.0;

  if (obj.material === 'neon') {
    return (
      <meshBasicMaterial 
        color={color} 
        transparent={opacity < 1}
        opacity={opacity}
      />
    );
  }

  if (obj.material === 'metal') {
    return (
      <meshStandardMaterial 
        color={color}
        roughness={0.12}
        metalness={0.92}
        transparent={opacity < 1}
        opacity={opacity}
        envMapIntensity={1.5}
      />
    );
  }

  if (obj.material === 'glass') {
    return (
      <meshStandardMaterial 
        color={color}
        roughness={0.08}
        metalness={0.1}
        transparent
        opacity={0.35}
        roughnessMap={null}
      />
    );
  }

  if (obj.material === 'wood') {
    return (
      <meshStandardMaterial 
        color="#8d6e63" // Warm brown base wood
        roughness={0.65}
        metalness={0.05}
        transparent={opacity < 1}
        opacity={opacity}
      />
    );
  }

  // default 'matte'
  return (
    <meshStandardMaterial 
      color={color}
      roughness={0.48}
      metalness={0.18}
      transparent={opacity < 1}
      opacity={opacity}
      emissive={new THREE.Color(emissiveColor)}
      emissiveIntensity={emissiveIntensity}
    />
  );
}

// Procedural Geometry mesh renderer
function SpatialObjectMesh({ obj, isSelected, onClick, onPointerOver, onPointerOut }) {
  const meshRef = useRef();

  // Gentle floating hover micro-animation for neon particles
  useFrame((state) => {
    if (obj.material === 'neon' && obj.type !== 'plane' && obj.id !== 'floor_default') {
      const time = state.clock.getElapsedTime();
      meshRef.current.position.y = obj.position[1] + Math.sin(time * 2 + obj.position[0]) * 0.08;
    }
  });

  const handlePointerDown = (e) => {
    e.stopPropagation();
    onClick(obj.id);
  };

  return (
    <mesh
      ref={meshRef}
      position={obj.position}
      rotation={obj.rotation}
      scale={obj.scale}
      onPointerDown={handlePointerDown}
      castShadow={obj.type !== 'plane'}
      receiveShadow
    >
      {obj.type === 'cube' && <boxGeometry args={[1, 1, 1]} />}
      {obj.type === 'sphere' && <sphereGeometry args={[0.5, 32, 32]} />}
      {obj.type === 'cylinder' && <cylinderGeometry args={[0.5, 0.5, 1, 32]} />}
      {obj.type === 'cone' && <coneGeometry args={[0.5, 1, 32]} />}
      {obj.type === 'torus' && <torusGeometry args={[0.5, 0.15, 16, 100]} />}
      {obj.type === 'plane' && <planeGeometry args={[1, 1]} />}

      {resolveMaterial(obj, isSelected)}

      {/* Selected Indicator Outline Mesh Overlay */}
      {isSelected && (
        <mesh scale={[1.05, 1.05, 1.05]}>
          {obj.type === 'cube' && <boxGeometry args={[1, 1, 1]} />}
          {obj.type === 'sphere' && <sphereGeometry args={[0.5, 32, 32]} />}
          {obj.type === 'cylinder' && <cylinderGeometry args={[0.5, 0.5, 1, 32]} />}
          {obj.type === 'cone' && <coneGeometry args={[0.5, 1, 32]} />}
          {obj.type === 'torus' && <torusGeometry args={[0.5, 0.15, 16, 100]} />}
          {obj.type === 'plane' && <planeGeometry args={[1, 1]} />}
          <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.65} />
        </mesh>
      )}
    </mesh>
  );
}

// Scene references cache reporter
function SceneCacheReporter({ onSceneRef }) {
  const { scene } = useThree();
  React.useEffect(() => {
    if (onSceneRef) onSceneRef(scene);
  }, [scene, onSceneRef]);
  return null;
}

export function SpatialCanvas({ objects, skybox, selectedId, setSelectedId, onSceneRef }) {
  return (
    <div className="w-full h-full relative" id="spatial-3d-viewport">
      
      <Canvas
        shadows
        camera={{ position: [5, 5, 8], fov: 50 }}
        className="w-full h-full bg-[#05070f]"
      >
        <SceneCacheReporter onSceneRef={onSceneRef} />

        {/* Ambient Warm Workspace Lighting */}
        <ambientLight intensity={skybox === 'starfield' || skybox === 'neon' ? 0.35 : 0.65} />
        
        {/* Soft shadow-casting spotlight */}
        <directionalLight
          position={[6, 10, 4]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-far={20}
          shadow-camera-left={-6}
          shadow-camera-right={6}
          shadow-camera-top={6}
          shadow-camera-bottom={-6}
        />

        {/* Neon accent light point for glow scenes */}
        {(skybox === 'neon' || skybox === 'cyberpunk') && (
          <pointLight position={[0, 3, 0]} color="#a855f7" intensity={2.5} distance={10} />
        )}

        {/* Environment Skyboxes */}
        {skybox === 'starfield' && <Stars radius={100} depth={50} count={5000} factor={4} saturation={0.5} fade speed={1} />}
        {skybox === 'neon' && <Stars radius={80} depth={30} count={2000} factor={6} saturation={0.9} fade speed={2} />}
        {skybox === 'sunset' && <color attach="background" args={['#271333']} />}
        {skybox === 'daylight' && <color attach="background" args={['#0f172a']} />}

        {/* R3F spatial design coordinate Grid */}
        <Grid
          renderOrder={-1}
          position={[0, 0.001, 0]}
          args={[15, 15]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#1e293b"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#334155"
          fadeDistance={25}
          infiniteGrid
        />

        {/* Work objects assembly loop */}
        {objects.map((obj) => (
          <SpatialObjectMesh
            key={obj.id}
            obj={obj}
            isSelected={selectedId === obj.id}
            onClick={setSelectedId}
          />
        ))}

        {/* Orbit Control System */}
        <OrbitControls 
          makeDefault 
          maxPolarAngle={Math.PI / 2 - 0.05} // Prevent rotating below plane
          minDistance={2}
          maxDistance={25}
        />
      </Canvas>

      {/* Floating Canvas Reticle */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none w-6 h-6 border border-white/10 rounded-full flex items-center justify-center">
        <div className="w-1.5 h-1.5 bg-cyan-500/40 rounded-full animate-ping"></div>
      </div>
    </div>
  );
}

export default SpatialCanvas;
