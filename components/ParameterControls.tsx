"use client";

import React from "react";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface ParameterControlsProps {
  parameters: {
    seed?: number;
    randomize_seed: boolean;
    ss_guidance_strength: number;
    ss_sampling_steps: number;
    slat_guidance_strength: number;
    slat_sampling_steps: number;
    mesh_simplify: number;
    texture_size: number;
    multi_image?: "stochastic" | "multidiffusion";
    glb_setting?: string;
    symmetry?: "off" | "auto" | "on";
  };
  onParameterChange: (key: string, value: any) => void;
  disabled?: boolean;
}

// Reusable number + range input
const NumberRangeInput = ({
  label,
  value,
  min,
  max,
  step,
  onChange,
  disabled = false,
  labelClassName = "",
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  labelClassName?: string;
}) => (
  <div className="space-y-1 w-full">
    <Label className={`text-sm ${labelClassName}`}>{label}</Label>
    <div className="flex items-center gap-3 w-full">
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        disabled={disabled}
        className="w-20 border rounded-md px-2 py-1 text-sm"
      />
      <input
        type="range"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        className="flex-1 accent-[#ffdf14]"
      />
    </div>
  </div>
);

export default function ParameterControls({
  parameters,
  onParameterChange,
  disabled = false,
}: ParameterControlsProps) {
  return (
    <Card
      className="shadow-md rounded-xl border h-[calc(100vh-7rem)] overflow-y-auto 
      scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent
      w-full sm:w-[300px] lg:w-[360px] xl:w-[400px] mr-4"
    >
      <CardHeader>
        <CardTitle className="text-base font-semibold text-black">
          Generation Settings
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Seed */}
        <Card className="p-4">
          <h3 className="text-sm font-medium mb-2 text-slate-500">Seed</h3>
          <input
            type="number"
            value={parameters.seed ?? 0}
            onChange={(e) =>
              onParameterChange("seed", parseInt(e.target.value) || 0)
            }
            disabled={parameters.randomize_seed || disabled}
            className="w-full border rounded-md px-3 py-2 text-sm mb-2"
          />
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={parameters.randomize_seed}
              onChange={(e) =>
                onParameterChange("randomize_seed", e.target.checked)
              }
              disabled={disabled}
              className="h-4 w-4 accent-[#ffdf14]"
            />
            <Label className="text-sm">Randomize Seed</Label>
          </div>
        </Card>

        {/* Stage 1 */}
        <Card className="p-4 space-y-3">
          <h3 className="text-sm font-medium text-slate-500">
            Stage 1: Sparse Structure Generation
          </h3>
          <NumberRangeInput
            label="Guidance Strength"
            value={parameters.ss_guidance_strength}
            min={1}
            max={15}
            step={0.5}
            onChange={(val) => onParameterChange("ss_guidance_strength", val)}
            disabled={disabled}
            labelClassName="text-slate-500"
          />
          <NumberRangeInput
            label="Sampling Steps"
            value={parameters.ss_sampling_steps}
            min={1}
            max={50}
            step={1}
            onChange={(val) => onParameterChange("ss_sampling_steps", val)}
            disabled={disabled}
            labelClassName="text-slate-500"
          />
        </Card>

        {/* Stage 2 */}
        <Card className="p-4 space-y-3">
          <h3 className="text-sm font-medium text-slate-500">
            Stage 2: Structure Latent Generation
          </h3>
          <NumberRangeInput
            label="Guidance Strength"
            value={parameters.slat_guidance_strength}
            min={1}
            max={10}
            step={0.5}
            onChange={(val) =>
              onParameterChange("slat_guidance_strength", val)
            }
            disabled={disabled}
            labelClassName="text-slate-500"
          />
          <NumberRangeInput
            label="Sampling Steps"
            value={parameters.slat_sampling_steps}
            min={1}
            max={50}
            step={1}
            onChange={(val) => onParameterChange("slat_sampling_steps", val)}
            disabled={disabled}
            labelClassName="text-slate-500"
          />
        </Card>

        {/* Symmetry Card */}
        <Card className="p-4">
          <h3 className="text-sm font-medium mb-2">Symmetry</h3>
          <div className="grid grid-cols-3 gap-3">
            {["off", "auto", "on"].map((type) => (
              <label
                key={type}
                className={`border rounded-md px-3 py-2 text-sm text-center cursor-pointer transition text-slate-500 ${
                  parameters.symmetry === type
                    ? "bg-[#ffdf14] border-[#ffdf14] font-medium text-black"
                    : "hover:bg-gray-100"
                }`}
              >
                <input
                  type="radio"
                  name="symmetry"
                  value={type}
                  checked={parameters.symmetry === type}
                  onChange={() => onParameterChange("symmetry", type)}
                  className="hidden"
                />
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </label>
            ))}
          </div>
        </Card>

        {/* Multi-Image Algorithm */}
        <Card className="p-4">
          <h3 className="text-sm font-medium mb-2">Multi-Image Algorithm</h3>
          <div className="grid grid-cols-2 gap-3">
            {["stochastic", "multidiffusion"].map((type) => (
              <label
                key={type}
                className={`border rounded-md px-3 py-2 text-sm text-center cursor-pointer transition text-slate-500 ${
                  parameters.multi_image === type
                    ? "bg-[#ffdf14] border-[#ffdf14] font-medium text-black"
                    : "hover:bg-gray-100"
                }`}
              >
                <input
                  type="radio"
                  name="multi_image"
                  value={type}
                  checked={parameters.multi_image === type}
                  onChange={() => onParameterChange("multi_image", type)}
                  className="hidden"
                />
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </label>
            ))}
          </div>
        </Card>

        {/* GLB Extraction */}
        <Card className="p-4">
          <h3 className="text-sm font-medium mb-2">GLB Extraction Settings</h3>
          <select
            className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#ffdf14] focus:border-[#ffdf14] bg-white"
            disabled={disabled}
            onChange={(e) => onParameterChange("glb_setting", e.target.value)}
            value={parameters.glb_setting ?? "default"}
          >
            <option value="default">Default</option>
            <option value="high">High Quality</option>
            <option value="light">Lightweight</option>
          </select>
        </Card>

        {/* Generate Button */}
        <Button
          className="w-full bg-[#ffdf14] hover:bg-yellow-300 text-black font-semibold rounded-lg py-2"
          disabled={disabled}
        >
          Generate & Extract GLB
        </Button>
      </CardContent>
    </Card>
  );
}
