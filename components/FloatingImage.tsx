import React, { forwardRef } from "react";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { DraggableObject } from "./DraggableObject";

interface FloatingImageProps {
  imageUrl: string;
  gridSize?: number;
}

export const FloatingImage = forwardRef<THREE.Group, FloatingImageProps>(
  ({ imageUrl, gridSize = 10 }, ref) => {
    const texture = useLoader(THREE.TextureLoader, imageUrl);

    const width = 3;
    const height = 3;
    const depth = 0.05;

    return (
      <DraggableObject position={[0, height / 2, 0]} gridSize={gridSize} ref={ref}>
        <mesh castShadow>
          <boxGeometry args={[width, height, depth]} />
          <meshStandardMaterial
            map={texture}
            transparent={true} 
            alphaTest={0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
      </DraggableObject>
    );
  }
);

FloatingImage.displayName = "FloatingImage";
