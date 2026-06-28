"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, ArrowRight } from "lucide-react";

type Frame = {
  id: string;
  name: string;
  type: string;
  description: string;
  price: number;
  sizes: string[];
  image_url: string;
};

// Map frame types to border style so preview cards feel alive
const frameStyles: Record<string, string> = {
  Wooden:  "border-[#5C3A21]",
  Metal:   "border-[#71717A]",
  Acrylic: "border-[#93C5FD]",
  Canvas:  "border-[#D6B896]",
};

export default function FramesCatalog() {
  const [frames, setFrames] = useState<Frame[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedSize, setSelectedSize] = useState("All");
  const [selectedPrice, setSelectedPrice] = useState("All");

  useEffect(() => {
    fetch("http://localhost:8000/api/frames")
      .then((res) => res.json())
      .then((data) => {
        setFrames(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch frames", err);
        setLoading(false);
      });
  }, []);

  const filteredFrames = frames.filter((frame) => {
    const matchesSearch = frame.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === "All" || frame.type === selectedType;
    const matchesSize = selectedSize === "All" || frame.sizes.includes(selectedSize);
    
    let matchesPrice = true;
    if (selectedPrice === "Under Rs. 50") matchesPrice = frame.price < 50;
    else if (selectedPrice === "Rs. 50 - Rs. 100") matchesPrice = frame.price >= 50 && frame.price <= 100;
    else if (selectedPrice === "Over Rs. 100") matchesPrice = frame.price > 100;

    return matchesSearch && matchesType && matchesSize && matchesPrice;
  });

  const types = ["All", ...Array.from(new Set(frames.map((f) => f.type)))];

  return (
    <div className="flex flex-col min-h-screen bg-[#FFFBF3]">

      {/* ─── CATALOG HERO BANNER ─── */}
      <div className="relative h-[340px] md:h-[420px] overflow-hidden">
        <Image
          src="/assets/gallery-room.jpg"
          alt="Gallery wall showcase"
          fill
          className="object-cover object-center"
          priority
        />
        {/* Dark + warm gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/50 to-black/80" />

        {/* Texture overlay */}
        <div
          className="absolute inset-0 opacity-10 mix-blend-overlay"
          style={{ backgroundImage: "url('/assets/texture-blur.jpg')", backgroundSize: "cover" }}
        />

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-4 z-10">
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-amber-300 mb-3">
            Curated Collection
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight drop-shadow-lg mb-4">
            Our Frame Collection
          </h1>
          <p className="text-white/70 text-lg max-w-xl">
            Browse our premium selection. Find the perfect frame, upload your photo, and preview it instantly.
          </p>
        </div>
      </div>

      {/* ─── FILTERS ─── */}
      <div className="sticky top-16 z-30 bg-[#FFFBF3]/95 backdrop-blur border-b border-amber-100 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row gap-4 items-center">
          {/* Search */}
          <div className="relative flex-1 max-w-md w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-800/50" />
            <input
              type="text"
              placeholder="Search frames…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-amber-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 text-sm text-amber-900"
            />
          </div>

          {/* Type filters */}
          <div className="flex gap-2 overflow-x-auto pb-1 shrink-0">
            {types.map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-5 py-2 rounded-xl whitespace-nowrap transition-all font-medium text-sm ${
                  selectedType === type
                    ? "bg-amber-900 text-white shadow-md"
                    : "bg-white text-amber-900 border border-amber-200 hover:bg-amber-50"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            {/* Size Filter */}
            <select
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-amber-200 bg-white text-amber-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            >
              <option value="All">All Sizes</option>
              <option value="5x7">5x7</option>
              <option value="8x10">8x10</option>
              <option value="11x14">11x14</option>
              <option value="16x20">16x20</option>
              <option value="20x24">20x24</option>
              <option value="24x36">24x36</option>
            </select>

            {/* Price Filter */}
            <select
              value={selectedPrice}
              onChange={(e) => setSelectedPrice(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-amber-200 bg-white text-amber-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            >
              <option value="All">Any Price</option>
              <option value="Under Rs. 50">Under Rs. 50</option>
              <option value="Rs. 50 - Rs. 100">Rs. 50 - Rs. 100</option>
              <option value="Over Rs. 100">Over Rs. 100</option>
            </select>
          </div>
        </div>
      </div>

      {/* ─── GRID ─── */}
      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-800" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredFrames.map((frame) => {
              const borderClass = frameStyles[frame.type] ?? "border-amber-900";
              return (
                <Link
                  href={`/frames/${frame.id}`}
                  key={frame.id}
                  className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-sm border border-amber-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1.5"
                >
                  {/* Frame preview area — uses gallery-room image masked inside the frame */}
                  <div className="aspect-[4/3] relative overflow-hidden flex items-center justify-center p-8 bg-[#F8F2E9]">
                    <div
                      className={frame.image_url ? `relative w-full h-full shadow-2xl overflow-hidden transition-transform duration-500 group-hover:scale-[1.03]` : `relative w-full h-full border-[18px] ${borderClass} shadow-2xl overflow-hidden transition-transform duration-500 group-hover:scale-[1.03]`}
                    >
                      {frame.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={frame.image_url}
                          alt={`${frame.name} preview`}
                          className="w-full h-full object-cover object-center"
                        />
                      ) : (
                        <Image
                          src="/assets/gallery-room.jpg"
                          alt={`${frame.name} preview`}
                          fill
                          className="object-cover object-center"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                      )}
                      {/* Soft inner glass shine */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 pointer-events-none" />
                    </div>
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-xl font-bold text-amber-900 leading-tight">{frame.name}</h3>
                        <span className="text-xs text-amber-700/70 font-medium">{frame.type}</span>
                      </div>
                      <span className="text-xl font-bold text-amber-700">Rs. {frame.price.toFixed(2)}</span>
                    </div>
                    <p className="text-amber-800/60 text-sm mb-4 line-clamp-2">{frame.description}</p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {frame.sizes.map((size) => (
                          <span
                            key={size}
                            className="text-xs font-medium px-2.5 py-1 bg-amber-50 border border-amber-200 text-amber-800 rounded-md"
                          >
                            {size}
                          </span>
                        ))}
                      </div>
                      <ArrowRight className="w-4 h-4 text-amber-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </Link>
              );
            })}

            {filteredFrames.length === 0 && !loading && (
              <div className="col-span-full text-center py-20 text-amber-800/50">
                <p className="text-5xl mb-4">🖼️</p>
                <p className="text-lg font-medium">No frames found matching your criteria.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
