'use client';

import React, { useRef, useState } from 'react';
import * as THREE from 'three';

interface DraggableObjectProps {
  children: React.ReactNode;
  position?: [number, number, number];
  gridSize?: number; // half-size of the grid (default 10 if 20x20)
}

export function DraggableObject({
  children,
  position = [0, 0.1, 0],
  gridSize = 10,
}: DraggableObjectProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [isDragging, setIsDragging] = useState(false);
  const offset = useRef(new THREE.Vector3());

  const fixedY = position[1]; // lock Y

  const clamp = (val: number, min: number, max: number) => Math.min(Math.max(val, min), max);

  const onPointerDown = (e: THREE.PointerEvent) => {
    e.stopPropagation();
    setIsDragging(true);
    offset.current.set(
      e.point.x - meshRef.current!.position.x,
      0,
      e.point.z - meshRef.current!.position.z
    );
  };

  const onPointerUp = (e: THREE.PointerEvent) => {
    e.stopPropagation();
    setIsDragging(false);
  };

  const onPointerMove = (e: THREE.PointerEvent) => {
    if (!isDragging) return;
    e.stopPropagation();

    // Calculate new X/Z with grid clamp
    const newX = clamp(e.point.x - offset.current.x, -gridSize, gridSize);
    const newZ = clamp(e.point.z - offset.current.z, -gridSize, gridSize);

    meshRef.current!.position.set(newX, fixedY, newZ);
  };

  return (
    <group
      ref={meshRef}
      position={position}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerMove={onPointerMove}
      castShadow
      receiveShadow
    >
      {children}
    </group>
  );
}
