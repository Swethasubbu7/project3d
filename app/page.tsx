'use client';

import React, { useState } from "react";
import ImageUploader from "@/components/ImageUploader";
import ParameterControls from "@/components/ParameterControls";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { GenerationRequest } from "@/lib/api";

export default function HomePage() {
  // ---------------- Parameters ----------------
  const [parameters, setParameters] = useState<GenerationRequest>({
    seed: 0,
    randomize_seed: false,
    ss_guidance_strength: 7.5,
    ss_sampling_steps: 12,
    slat_guidance_strength: 3,
    slat_sampling_steps: 12,
    mesh_simplify: 2,
    texture_size: 1024,
    multi_image: "multidiffusion",
    glb_setting: "default",
    symmetry: "off",
  });

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleParameterChange = (key: string, value: any) => {
    setParameters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="flex flex-1 h-full gap-4 overflow-hidden pt-[4.5rem] md:pt-[5rem] lg:pt-[5.5rem] ml-[4.5rem] md:ml-[5rem]">
      
      {/* LEFT PANEL: Generation Settings */}
      <div className="hidden md:block flex-shrink-0 mt-2">
        <ParameterControls parameters={parameters} onParameterChange={handleParameterChange} />
      </div>

      {/* MAIN CONTENT + RIGHT PANEL */}
      <div className="flex flex-1 flex-col lg:flex-row gap-4 min-h-0 mt-2">

        {/* CENTER PANEL: Image Upload + 3D Space */}
        <div className="flex-1 min-h-0">
          <ImageUploader params={parameters} />
        </div>

        {/* RIGHT PANEL: Project Details */}
        <div className="w-full lg:w-1/4 flex-shrink-0">
          <Card className="shadow-md rounded-xl border h-[calc(100vh-7rem)] overflow-y-auto">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-black">Project Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-500 mb-1">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter project name"
                  className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-[#ffdf14] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-500 mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write a short description..."
                  rows={5}
                  className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-[#ffdf14] focus:outline-none"
                />
              </div>

              <Button
                className="w-full bg-[#ffdf14] hover:bg-yellow-300 text-black font-semibold rounded-lg py-2 flex items-center justify-center gap-2"
                onClick={() => console.log({ name, description, parameters })}
              >
                <Upload className="w-5 h-5 text-black" />
                Publish
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
