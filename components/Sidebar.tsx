'use client';

import { useState } from "react";
import {
  Image,
  Type,
  Palette,
  PlayCircle,
  Code,
  HelpCircle,
  Menu,
  X,
} from "lucide-react";

const menuItems = [
  { icon: Image, label: "Image", description: "Convert image into 3D" },
  { icon: Type, label: "Text", description: "Generate 3D from text" },
  { icon: Palette, label: "AI Texturing", description: "Add textures using AI" },
  { icon: PlayCircle, label: "Animation", description: "Animate your models" },
  { icon: Code, label: "API", description: "Access API for integration" },
];

export default function Sidebar() {
  const [active, setActive] = useState("Image");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tooltip, setTooltip] = useState<{text: string; desc: string; x: number; y: number} | null>(null);

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden fixed top-[3.5rem] left-0 right-0 h-14 bg-white border-b flex items-center px-3 z-50">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-md hover:bg-gray-100"
        >
          {mobileOpen ? <X className="h-5 w-5 text-gray-600" /> : <Menu className="h-5 w-5 text-gray-600" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed top-[3.5rem] left-0 z-40 w-16 
          h-[calc(100vh-3.5rem)] bg-white border-r shadow-lg
          transform transition-transform duration-300 ease-in-out
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"} 
          md:translate-x-0 flex flex-col items-center`}
      >
        {/* Scrollable Menu */}
        <nav className="flex flex-col flex-1 space-y-2 overflow-y-auto p-2">
          {menuItems.map((item) => {
            const isActive = active === item.label;
            return (
              <button
                key={item.label}
                onClick={(e) => {
                  setActive(item.label);
                  setMobileOpen(false);
                }}
                onMouseEnter={(e) => {
                  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                  setTooltip({ text: item.label, desc: item.description, x: rect.right + 10, y: rect.top + rect.height / 2 });
                }}
                onMouseLeave={() => setTooltip(null)}
                className={`flex items-center justify-center w-12 h-12 rounded-md transition-colors
                    ${isActive ? "bg-[#ffdf14] text-gray-900 shadow" : "text-gray-600 hover:bg-gray-100"}`}
              >
                <item.icon className={`h-6 w-6 ${isActive ? "text-gray-900" : "text-gray-700"}`} />
              </button>
            );
          })}
        </nav>

        {/* Footer Help & Support */}
        <div className="p-2 border-t w-full flex justify-center">
          <button
            className="flex items-center justify-center w-12 h-12 text-gray-600 hover:bg-gray-100 rounded-md"
            onMouseEnter={(e) => {
              const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
              setTooltip({ text: "Help & Support", desc: "Get assistance and support", x: rect.right + 10, y: rect.top + rect.height / 2 });
            }}
            onMouseLeave={() => setTooltip(null)}
          >
            <HelpCircle className="h-6 w-6" />
          </button>
        </div>
      </aside>

      {/* Tooltip Floating over Page */}
      {tooltip && (
        <div
          className="fixed bg-gray-900 text-white text-xs rounded-md p-2 shadow-lg z-50 w-44 pointer-events-none"
          style={{ top: tooltip.y, left: tooltip.x, transform: "translateY(-50%)" }}
        >
          <span className="font-semibold">{tooltip.text}</span>
          <p className="text-gray-300 mt-1">{tooltip.desc}</p>
        </div>
      )}

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/25 z-30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  );
}
