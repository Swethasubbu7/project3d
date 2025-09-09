'use client';

import React, { Suspense, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, Environment, ContactShadows } from '@react-three/drei';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Eye, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import type { JobResponse } from '@/lib/api';
import { TrellisAPI } from '@/lib/api';

interface ModelViewerProps {
  job: JobResponse;
}

function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const meshRef = useRef<any>();

  return (
    <primitive 
      ref={meshRef}
      object={scene} 
      scale={1}
      position={[0, 0, 0]}
    />
  );
}

export default function ModelViewer({ job }: ModelViewerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const controlsRef = useRef<any>();

  const resetView = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  const downloadFile = async (fileType: 'glb' | 'gaussian' | 'video') => {
    const url = TrellisAPI.getDownloadUrl(job.job_id, fileType);
    const link = document.createElement('a');
    link.href = url;
    link.download = `model_${job.job_id.slice(0, 8)}.${fileType === 'gaussian' ? 'ply' : fileType}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (job.status !== 'completed' || !job.glb_url) {
    return null;
  }

  const glbUrl = TrellisAPI.getDownloadUrl(job.job_id, 'glb');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              3D Model Viewer
            </span>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={resetView}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset View
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* 3D Viewer */}
            <div className="relative w-full h-96 bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg overflow-hidden border">
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-2"></div>
                    <p className="text-sm text-muted-foreground">Loading 3D model...</p>
                  </div>
                </div>
              )}
              
              <Canvas
                camera={{ position: [0, 0, 5], fov: 45 }}
                className="w-full h-full"
                onCreated={() => setIsLoading(false)}
              >
                <ambientLight intensity={0.4} />
                <directionalLight position={[10, 10, 5]} intensity={1} />
                <directionalLight position={[-10, -10, -5]} intensity={0.3} />
                
                <Suspense fallback={null}>
                  <Model url={glbUrl} />
                  <Environment preset="studio" />
                  <ContactShadows 
                    position={[0, -1, 0]} 
                    opacity={0.4} 
                    scale={10} 
                    blur={2} 
                  />
                </Suspense>
                
                <OrbitControls 
                  ref={controlsRef}
                  enablePan={true}
                  enableZoom={true}
                  enableRotate={true}
                  autoRotate={false}
                  autoRotateSpeed={0.5}
                />
              </Canvas>
            </div>

            {/* Download Options */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Button
                onClick={() => downloadFile('glb')}
                className="flex items-center gap-2"
                variant="outline"
              >
                <Download className="h-4 w-4" />
                GLB Model
              </Button>
              
              <Button
                onClick={() => downloadFile('gaussian')}
                className="flex items-center gap-2"
                variant="outline"
              >
                <Download className="h-4 w-4" />
                Gaussian (.ply)
              </Button>
              
              <Button
                onClick={() => downloadFile('video')}
                className="flex items-center gap-2"
                variant="outline"
              >
                <Download className="h-4 w-4" />
                Preview Video
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}