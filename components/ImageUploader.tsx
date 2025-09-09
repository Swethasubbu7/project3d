'use client';

import React, { useCallback, useRef, useState, useEffect, Suspense } from "react";
import { useDropzone } from "react-dropzone";
import { Upload } from "lucide-react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, ContactShadows, Edges } from "@react-three/drei";
import { TrellisAPI, GenerationRequest, JobResponse } from "@/lib/api";
import { FloatingImage } from "./FloatingImage";
import { GLBModel } from "./GLBModel";
import * as THREE from 'three';

interface ImageUploaderProps {
  params: GenerationRequest;
}

export default function ImageUploader({ params }: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [glbUrl, setGlbUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'pending' | 'processing' | 'completed' | 'failed'>('idle');

  const controlsRef = useRef<any>();
  const objectRef = useRef<any>();
  const GRID_SIZE = 10;

  const onDrop = useCallback((files: File[]) => {
    if (!files || files.length === 0) return;
    setSelectedFile(files[0]);
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    multiple: false,
    accept: { "image/*": [] },
  });

  const handleUploadClick = () => fileInputRef.current?.click();

  // ---------------- Process Uploaded File ----------------
  useEffect(() => {
    if (!selectedFile) {
      setUploadedImageUrl(null);
      setGlbUrl(null);
      return;
    }

    let previewUrl: string | null = null;
    setStatus("pending");

    const processAndUpload = async () => {
      try {
        let processedBlob: Blob | File = selectedFile;

        // Try remove background
        try {
          const formDataBG = new FormData();
          formDataBG.append("file", selectedFile);
          const bgRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/remove-bg`, { method: "POST", body: formDataBG });
          if (bgRes.ok) processedBlob = await bgRes.blob();
        } catch {}

        previewUrl = URL.createObjectURL(processedBlob);
        setUploadedImageUrl(previewUrl);

        const finalFile = processedBlob instanceof File
          ? processedBlob
          : new File([processedBlob], selectedFile.name, { type: selectedFile.type });

        const job: JobResponse = await TrellisAPI.uploadImage(finalFile, params);
        setJobId(job.job_id);
        setStatus(job.status);
      } catch {
        setStatus("failed");
      }
    };

    processAndUpload();
    return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); };
  }, [selectedFile, params]);

  // ---------------- Poll Job Status ----------------
  useEffect(() => {
    if (!jobId) return;
    const interval = setInterval(async () => {
      try {
        const job = await TrellisAPI.getJobStatus(jobId);
        setStatus(job.status);
        if (job.status === "completed" && job.glb_url) {
          setGlbUrl(job.glb_url);
          setUploadedImageUrl(null);
          clearInterval(interval);
        }
        if (job.status === "failed") clearInterval(interval);
      } catch {
        clearInterval(interval);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [jobId]);

  // ---------------- Auto-Focus Camera ----------------
  useEffect(() => {
    if (!objectRef.current || !controlsRef.current) return;

    const box = new THREE.Box3().setFromObject(objectRef.current);
    const center = new THREE.Vector3();
    box.getCenter(center);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    const distance = maxDim * 2;

    controlsRef.current.target.copy(center);
    controlsRef.current.object.position.set(center.x, center.y + distance / 2, center.z + distance);
    controlsRef.current.update();
  }, [uploadedImageUrl, glbUrl]);

  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-7rem)]">

      {/* ---------------- Upload Box ---------------- */}
      <div {...getRootProps()} className="border-2 border-dashed rounded-md flex flex-col items-center justify-center text-gray-500 cursor-pointer transition-colors h-[120px] flex-shrink-0">
        <input {...getInputProps()} ref={fileInputRef} />
        <div className="flex flex-col items-center justify-center p-4">
          <Upload className="w-6 h-6 mb-2 text-gray-400" />
          {selectedFile ? (
            <div className="text-center">
              <p className="text-gray-700 text-sm mb-2">{selectedFile.name}</p>
              <button onClick={() => { setSelectedFile(null); setGlbUrl(null); setUploadedImageUrl(null); }} className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-md hover:bg-red-200">Remove</button>
              <p className="text-sm mt-1">Status: {status}</p>
            </div>
          ) : (
            <>
              <p className="text-gray-500 text-sm mb-2 text-center">Drag & drop your image here</p>
              <button onClick={handleUploadClick} className="px-4 py-2 rounded-md bg-gray-100 text-black hover:bg-yellow-200 text-sm font-medium">Upload Image</button>
            </>
          )}
        </div>
      </div>

      {/* ---------------- 3D Space ---------------- */}
      <div className="border border-gray-200 rounded-md shadow-sm flex-1 relative bg-[#f8f8f8]">
        {!uploadedImageUrl && !glbUrl && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 pointer-events-none">
            <h2 className="text-lg font-semibold">3D Space</h2>
            <p className="text-sm mt-1 px-2 text-center">Upload an image to place it on the grid</p>
          </div>
        )}

        {/* ------------- Canvas Starts Here ------------- */}
        <Canvas shadows camera={{ position: [5, 5, 5], fov: 50 }} className="w-full h-full">
          {/* Lights */}
          <ambientLight intensity={0.4} />
          <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
          <directionalLight position={[-10, 10, -5]} intensity={0.5} />
          <spotLight position={[0, 10, 0]} intensity={0.6} angle={0.3} penumbra={1} castShadow />

          {/* Floor */}
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[50, 50]} />
            <shadowMaterial opacity={0.2} />
          </mesh>

          <gridHelper args={[GRID_SIZE * 2, GRID_SIZE * 2, "#aaa", "#ddd"]} />

          <Suspense fallback={null}>
            {uploadedImageUrl && <FloatingImage imageUrl={uploadedImageUrl} ref={objectRef} gridSize={GRID_SIZE} />}
            {glbUrl && <GLBModel glbUrl={glbUrl} ref={objectRef} gridSize={GRID_SIZE} />}
            <Environment preset="studio" />
            <ContactShadows position={[0, 0, 0]} opacity={0.4} scale={10} blur={2} />
          </Suspense>

          <OrbitControls ref={controlsRef} enablePan enableZoom enableRotate maxPolarAngle={Math.PI / 2} />
        </Canvas>
      </div>
    </div>
  );
}
