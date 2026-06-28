"use client";

import { useEffect, useState, useRef, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { Upload, ArrowRight, CheckCircle, X, LogIn, ZoomIn, ZoomOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

type Frame = {
  id: string;
  name: string;
  type: string;
  price: number;
  image_url?: string;
  sizes: string[];
  inset_x?: number;
  inset_y?: number;
  inset?: number; // legacy fallback
  frame_scale_x?: number;
  frame_scale_y?: number;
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

function PreviewContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, token } = useAuth();
  
  const frameId = searchParams.get("frame_id");
  const size = searchParams.get("size");

  const [allFrames, setAllFrames] = useState<Frame[]>([]);
  const [frame, setFrame] = useState<Frame | null>(null);
  const [loading, setLoading] = useState(true);

  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!frameId || !size) {
      router.push("/frames");
      return;
    }

    fetch("http://localhost:8000/api/frames")
      .then((res) => res.json())
      .then((data) => {
        setAllFrames(data);
        const found = data.find((f: Frame) => f.id === frameId);
        if (found) setFrame(found);
        setLoading(false);
      });
  }, [frameId, size, router]);

  const handleFrameChange = (newId: string) => {
    const newFrame = allFrames.find(f => f.id === newId);
    if (newFrame) {
      setFrame(newFrame);
      const url = new URL(window.location.href);
      url.searchParams.set("frame_id", newId);
      
      // If the new frame doesn't support the currently selected size, switch to its default size
      if (!newFrame.sizes.includes(size!)) {
        url.searchParams.set("size", newFrame.sizes[0]);
      }
      
      router.replace(url.pathname + url.search);
    }
  };

  const handleSizeChange = (newSize: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("size", newSize);
    router.replace(url.pathname + url.search);
  };

  const uploadFile = useCallback(async (file: File) => {
    if (!user) { router.push("/login"); return; }
    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (JPG or PNG).");
      return;
    }
    
    // File size validation (max 50MB for high-res images)
    if (file.size > 50 * 1024 * 1024) {
      alert("File size exceeds 50MB. Please upload a smaller image.");
      return;
    }

    // Resolution validation
    const checkResolution = (file: File): Promise<boolean> => {
      return new Promise((resolve) => {
        const img = new window.Image();
        img.onload = () => {
          URL.revokeObjectURL(img.src);
          // Require at least 500x500
          if (img.width < 500 || img.height < 500) {
            alert("Image resolution is too low. Please upload an image of at least 500x500 pixels for printing quality.");
            resolve(false);
          } else {
            resolve(true);
          }
        };
        img.onerror = () => resolve(false);
        img.src = URL.createObjectURL(file);
      });
    };

    const isHighRes = await checkResolution(file);
    if (!isHighRes) return;

    const localUrl = URL.createObjectURL(file);
    setLocalPreview(localUrl);
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("http://localhost:8000/api/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      setPhotoUrl("http://localhost:8000" + data.image_url);
    } catch {
      alert("Failed to upload image.");
      setLocalPreview(null);
    } finally {
      setUploading(false);
    }
  }, [user, token, router]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  const clearPhoto = () => {
    setLocalPreview(null);
    setPhotoUrl(null);
    setScale(1);
    setPosition({ x: 0, y: 0 });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomSensitivity = 0.05;
    const delta = e.deltaY > 0 ? -zoomSensitivity : zoomSensitivity;
    setScale((prev) => Math.min(Math.max(0.5, prev + delta), 4));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  if (loading) return <div className="flex justify-center items-center min-h-[60vh]"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-800" /></div>;
  if (!frame) return <div className="text-center py-20 text-amber-900 text-xl">Frame not found.</div>;

  const borderClass = frameBorderColors[frame.type] ?? "border-amber-900";
  const shadowClass = frameShadowColors[frame.type] ?? "shadow-2xl";

  const getFrameStyle = (sizeStr: string | null) => {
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

  const proceedToOrder = () => {
    if (!photoUrl) return;
    const url = new URL(window.location.origin + "/order");
    url.searchParams.set("frame_id", frame.id);
    url.searchParams.set("size", size!);
    url.searchParams.set("photo_url", photoUrl);
    url.searchParams.set("scale", scale.toString());
    url.searchParams.set("x", position.x.toString());
    url.searchParams.set("y", position.y.toString());
    router.push(url.pathname + url.search);
  };

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-10 h-10 rounded-full bg-amber-900 text-white flex items-center justify-center font-bold">1</div>
        <div className="h-0.5 w-16 bg-amber-900"></div>
        <div className="w-10 h-10 rounded-full bg-amber-900 text-white flex items-center justify-center font-bold ring-4 ring-amber-200">2</div>
        <div className="h-0.5 w-16 bg-amber-200"></div>
        <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-900 flex items-center justify-center font-bold">3</div>
      </div>

      <div className="flex flex-col xl:flex-row gap-10">
        <div className="flex-1">
          <div className="relative bg-gradient-to-br from-[#F5ECE0] to-[#EDE0CE] rounded-3xl overflow-hidden min-h-[500px] flex items-center justify-center shadow-inner border border-amber-200">
            <div className="absolute inset-0 opacity-20"><Image src="/assets/gallery-room.jpg" alt="" fill className="object-cover" /></div>
            
            <div className="relative z-10 p-10 flex items-center justify-center w-full">
              {frame.image_url ? (
                /* ── Real frame photo with masked center opening ── */
                <div
                  className={`relative overflow-hidden transition-all duration-700 ${localPreview ? "cursor-move" : ""}`}
                  style={{ width: "100%", ...getFrameStyle(size) }}
                  onWheel={localPreview ? handleWheel : undefined}
                  onMouseDown={localPreview ? handleMouseDown : undefined}
                  onMouseMove={localPreview ? handleMouseMove : undefined}
                  onMouseUp={localPreview ? handleMouseUp : undefined}
                  onMouseLeave={localPreview ? handleMouseUp : undefined}
                >
                  {/* Layer 1: Customer photo inset to fit the frame opening */}
                  <div className="absolute overflow-hidden bg-white/50 shadow-inner" style={{ top: `${frame.inset_y ?? frame.inset ?? 18}%`, bottom: `${frame.inset_y ?? frame.inset ?? 18}%`, left: `${frame.inset_x ?? frame.inset ?? 18}%`, right: `${frame.inset_x ?? frame.inset ?? 18}%` }}>
                    {localPreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={localPreview}
                        alt="Preview"
                        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                        style={{
                          transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                          transformOrigin: "center center"
                        }}
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-amber-900/40 font-medium text-xs text-center px-2">
                        Upload photo
                      </div>
                    )}
                  </div>
                  {/* Layer 2: Frame image scaled to cover white padding */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={frame.image_url}
                    alt={frame.name}
                    className="absolute inset-0 w-full h-full pointer-events-none z-10"
                    style={{
                      objectFit: "fill",
                      mixBlendMode: "multiply",
                      transform: `scaleX(${frame.frame_scale_x ?? 1.0}) scaleY(${frame.frame_scale_y ?? 1.0})`,
                      transformOrigin: "center center"
                    }}
                  />
                </div>
              ) : (
                /* ── CSS border fallback for frames without a photo ── */
                <div
                  className={`relative border-[22px] ${borderClass} ${shadowClass} overflow-hidden transition-all duration-700 bg-amber-50 ${localPreview ? "cursor-move" : ""}`}
                  style={{ width: "100%", ...getFrameStyle(size) }}
                  onWheel={localPreview ? handleWheel : undefined}
                  onMouseDown={localPreview ? handleMouseDown : undefined}
                  onMouseMove={localPreview ? handleMouseMove : undefined}
                  onMouseUp={localPreview ? handleMouseUp : undefined}
                  onMouseLeave={localPreview ? handleMouseUp : undefined}
                >
                  {localPreview ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={localPreview}
                        alt="Preview"
                        className="absolute inset-0 w-full h-full object-cover block pointer-events-none"
                        style={{
                          transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                          transformOrigin: "center center"
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/[0.06] to-white/0 pointer-events-none" />
                    </>
                  ) : (
                    <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center text-amber-900/40 font-medium">
                      Upload photo to preview
                    </div>
                  )}
                </div>
              )}
            </div>
            {localPreview && (
              <>
                <button onClick={clearPhoto} className="absolute top-4 right-4 z-20 bg-black/40 text-white rounded-full p-1.5 hover:bg-red-500/70"><X className="w-4 h-4" /></button>
                
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg border border-amber-200/50">
                  <button 
                    onClick={() => setScale(s => Math.max(0.1, s - 0.1))} 
                    className="p-1.5 text-amber-900 hover:bg-amber-100 rounded-full transition-colors"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-medium text-amber-900 w-12 text-center">
                    {Math.round(scale * 100)}%
                  </span>
                  <button 
                    onClick={() => setScale(s => Math.min(3, s + 0.1))} 
                    className="p-1.5 text-amber-900 hover:bg-amber-100 rounded-full transition-colors"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="w-full xl:w-[420px] space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-amber-100 p-8">
            <h3 className="text-xl font-bold text-amber-900 mb-6">Upload Your Photo</h3>
            
            <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handlePhotoUpload} />
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if(f) uploadFile(f); }}
              className={`cursor-pointer w-full py-10 border-2 border-dashed rounded-2xl text-center transition-all ${dragOver ? "border-amber-500 bg-amber-50" : "border-amber-300 hover:border-amber-500 hover:bg-amber-50"}`}
            >
              <Upload className="w-10 h-10 text-amber-600 mx-auto mb-3" />
              <p className="text-amber-900 font-bold">{uploading ? "Uploading…" : "Click or Drag to Upload"}</p>
            </div>
            
            {localPreview && !uploading && (
              <div className="mt-4 flex items-center gap-2 text-green-700 bg-green-50 p-3 rounded-xl text-sm font-medium border border-green-200">
                <CheckCircle className="w-4 h-4" /> Photo ready for framing
              </div>
            )}

            {!user && (
              <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-900">
                <LogIn className="w-4 h-4 mb-2 inline-block" /> Please <Link href="/login" className="underline font-bold">sign in</Link> to upload and order.
              </div>
            )}

            <div className="mt-8 pt-8 border-t border-amber-100">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold text-amber-900 mb-1.5">Change Frame</label>
                  <select 
                    value={frame.id} 
                    onChange={(e) => handleFrameChange(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-amber-200 bg-[#FFFBF3] focus:ring-2 focus:ring-amber-500/50 text-amber-900 text-sm outline-none"
                  >
                    {allFrames.map(f => (
                      <option key={f.id} value={f.id}>{f.name} - {f.type}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-amber-900 mb-1.5">Change Size</label>
                  <select 
                    value={size ?? ""} 
                    onChange={(e) => handleSizeChange(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-amber-200 bg-[#FFFBF3] focus:ring-2 focus:ring-amber-500/50 text-amber-900 text-sm outline-none"
                  >
                    {frame.sizes.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-between text-sm mb-2 text-amber-800 mt-6 pt-4 border-t border-amber-100/50">
                <span>{frame.name} ({size})</span>
                <span className="font-bold">Rs. {frame.price.toFixed(2)}</span>
              </div>
              <button
                onClick={proceedToOrder}
                disabled={!photoUrl || !user}
                className="w-full mt-4 py-4 bg-amber-900 text-white rounded-2xl font-bold hover:bg-amber-950 transition-all disabled:opacity-50 flex justify-center gap-2"
              >
                Proceed to Order <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PreviewPage() {
  return (
    <div className="min-h-screen bg-[#FFFBF3]">
      <Suspense fallback={<div className="p-20 text-center text-amber-900">Loading editor...</div>}>
        <PreviewContent />
      </Suspense>
    </div>
  );
}
