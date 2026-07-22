"use client";

import React from "react";

export default function BrandHeader() {
  return (
    <header className="bg-[#2C221E] text-[#B8860B] py-6 px-8 flex items-center justify-center border-b border-[#3E352F] shadow-inner flex-shrink-0">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold tracking-widest font-heading drop-shadow-md">
          ASSETMIND
        </h1>
        <p className="text-[10px] uppercase font-mono tracking-[0.25em] text-[#FAF8F5]/80 mt-1.5">
          Unified Asset & Operations Brain
        </p>
      </div>
    </header>
  );
}
