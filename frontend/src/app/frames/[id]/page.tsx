"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowRight, Image as ImageIcon } from "lucide-react";

type Frame = {
  id: string;
  name: string;
  type: string;
  description: string;
  price: number;
  sizes: string[];
  image_url: string;
};

const frameBorderColors: Record<string, string> = {
  Wooden:  "border-[#5C3A21]",
  Metal:   "border-[#9CA3AF]",
  Acrylic: "border-[#BFDBFE]",
  Canvas:  "border-[#D6B896]",
};

const frameShadowColors: Record<string, string> = {
  Wooden:  "shadow-[0_20px_60px_rgba(92,58,33,0.5)]",
  Metal:   "shadow-[0_20px_60px_rgba(100,116,139,0.4)]",
  Acrylic: "shadow-[0_20px_60px_rgba(96,165,250,0.3)]",
  Canvas:  "shadow-[0_20px_60px_rgba(214,184,150,0.4)]",
};

export default function FrameDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [frame, setFrame] = useState<Frame | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState("");

  useEffect(() => {
    fetch("http://localhost:8000/api/frames")
      .then((res) => res.json())
      .then((data) => {
        const found = data.find((f: Frame) => f.id === id);
        if (found) {
          setFrame(found);
          setSelectedSize(found.sizes[0]);
        }
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-800" />
      </div>
    );
  }

  if (!frame) {
    return <div className="text-center py-20 text-amber-900 text-xl">Frame not found.</div>;
  }

  const borderClass = frameBorderColors[frame.type] ?? "border-amber-900";
  const shadowClass = frameShadowColors[frame.type] ?? "shadow-2xl";

  const getFrameStyle = (sizeStr: string) => {
    if (!sizeStr) return { aspectRatio: "4/3", maxWidth: "85%" };
    const [w, h] = sizeStr.toLowerCase().split("x").map(Number);
    if (w && h) {
      const maxDim = Math.max(w, h);
      const scale = Math.min(1, 0.45 + (maxDim / 40) * 0.55);
      return { 
        aspectRatio: `${w}/${h}`,
        maxWidth: `${85 * scale}%`
      };
    }
    return { aspectRatio: "4/3", maxWidth: "85%" };
  };

  return (
    <div className="min-h-screen bg-[#FFFBF3]">
      {/* Page Header */}
      <div className="bg-white border-b border-amber-100 shadow-sm">
        <div className="container mx-auto px-4 py-5 flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="text-amber-800 hover:text-amber-900 text-sm font-medium flex items-center gap-1 group"
          >
            <span className="transition-transform group-hover:-translate-x-1">←</span> Back to Catalog
          </button>
          <div className="h-4 w-px bg-amber-200" />
          <div>
            <h1 className="text-xl font-bold text-amber-900 leading-tight">{frame.name}</h1>
            <p className="text-xs text-amber-700/60">{frame.type} · from Rs. {frame.price.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        <div className="flex flex-col xl:flex-row gap-10">
          
          {/* LEFT: Frame Visual Preview */}
          <div className="flex-1">
            <div className="relative bg-gradient-to-br from-[#F5ECE0] to-[#EDE0CE] rounded-3xl overflow-hidden min-h-[500px] flex items-center justify-center shadow-inner border border-amber-200">
              <div className="absolute inset-0 opacity-20">
                <Image src="/assets/gallery-room.jpg" alt="" fill className="object-cover" />
              </div>
              <div className="absolute -bottom-20 -right-20 w-80 h-80 opacity-10 blur-2xl">
                <Image src="/assets/animation.jpg" alt="" fill className="object-cover rounded-full" />
              </div>

              <div className="relative z-10 p-6 flex items-center justify-center w-full">
                {frame.image_url ? (
                  /* Show uploaded frame photo with multiply blend — same as preview page */
                  <div 
                    className="relative overflow-hidden transition-all duration-700"
                    style={{ width: "100%", ...getFrameStyle(selectedSize) }}
                  >
                    {/* White background layer so multiply works */}
                    <div className="absolute inset-0 bg-white" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={frame.image_url}
                      alt={frame.name}
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      style={{ objectFit: "fill", mixBlendMode: "multiply" }}
                    />
                  </div>
                ) : (
                  /* Generic "Empty Frame" placeholder */
                  <div
                    className={`relative border-[22px] ${borderClass} ${shadowClass} overflow-hidden transition-all duration-700`}
                    style={{ width: "100%", ...getFrameStyle(selectedSize) }}
                  >
                    <div className="relative w-full h-full bg-amber-100 transition-all duration-700">
                      <Image
                        src="/assets/gallery-room.jpg"
                        alt="Sample preview"
                        fill
                        className="object-cover opacity-60"
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20 text-center px-4">
                        <ImageIcon className="w-12 h-12 text-white/80 mb-3" />
                        <p className="text-white font-bold text-lg">Empty Frame</p>
                        <p className="text-white/70 text-sm">Proceed to next step to upload your photo</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Details & Size Selection */}
          <div className="w-full xl:w-[420px] space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-amber-100 p-8">
              <h2 className="text-3xl font-extrabold text-amber-900 mb-2">{frame.name}</h2>
              <p className="text-amber-700 font-medium mb-6 uppercase tracking-widest text-xs">{frame.type} Frame</p>
              
              <p className="text-amber-900/80 mb-8 leading-relaxed">
                {frame.description}
              </p>

              <h3 className="text-sm font-bold text-amber-900 uppercase tracking-widest mb-4">
                Select Size
              </h3>
              <div className="grid grid-cols-2 gap-3 mb-8">
                {frame.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                      selectedSize === size
                        ? "border-amber-900 bg-amber-900 text-white shadow-md scale-[1.03]"
                        : "border-amber-200 text-amber-900 hover:border-amber-400 hover:bg-amber-50"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between mb-8 pb-8 border-b border-amber-100">
                <span className="text-amber-800/70 font-medium text-lg">Base Price</span>
                <span className="text-3xl font-bold text-amber-900">Rs. {frame.price.toFixed(2)}</span>
              </div>

              <button
                onClick={() => router.push(`/preview?frame_id=${frame.id}&size=${selectedSize}`)}
                className="w-full py-4 bg-amber-900 text-white rounded-2xl font-bold text-lg hover:bg-amber-950 transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-amber-900/30 hover:scale-[1.02]"
              >
                Proceed to Upload <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
