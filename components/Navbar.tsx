'use client';

import { useState } from "react";
import { Bell, User } from "lucide-react";

export default function Navbar() {
  // Track which link is active
  const [activeLink, setActiveLink] = useState("Home");

  // Function to update active link
  const handleLinkClick = (link: string) => {
    setActiveLink(link);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 h-14 border-b-4 border-[#ffdf14] bg-white flex items-center justify-between px-6 z-50">
      {/* Left: Logo */}
      <div className="flex items-center space-x-2">
        <span className="text-xl font-bold text-[#ffdf14]">Logo</span>
      </div>

      {/* Center: Navigation Links */}
      <div className="hidden md:flex space-x-8 text-sm font-medium">
        {["Home", "Gallery", "Explore", "Docs/Help"].map((link) => (
          <button
            key={link}
            onClick={() => handleLinkClick(link)}
            className={`transition-colors duration-200 ${
              activeLink === link
                ? "text-[#ffdf14] font-semibold"
                : "text-gray-700 hover:text-[#ffdf14]"
            }`}
          >
            {link}
          </button>
        ))}
      </div>

      {/* Right: Notification & Profile */}
      <div className="flex items-center space-x-4">
        <button className="p-2 rounded-full hover:bg-gray-100 relative">
          <Bell className="w-5 h-5 text-gray-600" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-[#ffdf14] rounded-full"></span>
        </button>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <User className="w-5 h-5 text-gray-600" />
        </button>
      </div>
    </nav>
  );
}
