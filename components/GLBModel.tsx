'use client';

import React, { forwardRef, useRef, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { DraggableObject } from './DraggableObject';
import * as THREE from 'three';

interface GLBModelProps {
  glbUrl: string;
}

// Forward ref for auto-focus
export const GLBModel = forwardRef<THREE.Object3D, GLBModelProps>(({ glbUrl }, ref) => {
  const { scene } = useGLTF(glbUrl);
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  // Auto-rotate when not hovered
  useFrame((state, delta) => {
    if (meshRef.current && !hovered) {
      meshRef.current.rotation.y += delta * 0.2; // slow rotation
    }
  });

  return (
    <DraggableObject position={[0, 0, 0]}>
      <primitive
        ref={(node) => {
          meshRef.current = node!;
          if (ref && 'current' in ref) ref.current = node!;
        }}
        object={scene}
        scale={hovered ? 1.05 : 1} // scale up slightly on hover
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        castShadow
        receiveShadow
      />
    </DraggableObject>
  );
});

GLBModel.displayName = 'GLBModel';
