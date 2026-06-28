"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ArrowRight, Package } from "lucide-react";

type Frame = {
  id: string;
  name: string;
  type: string;
  material?: string;
  price: number;
  sizes: string[];
  image_url?: string;
  inset_x?: number;
  inset_y?: number;
  inset?: number; // legacy fallback
  frame_scale_x?: number;
  frame_scale_y?: number;
};

function OrderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, token } = useAuth();

  const frameId = searchParams.get("frame_id");
  const size = searchParams.get("size");
  const photoUrl = searchParams.get("photo_url");
  const scale = parseFloat(searchParams.get("scale") || "1");
  const adjust_x = parseFloat(searchParams.get("x") || "0");
  const adjust_y = parseFloat(searchParams.get("y") || "0");

  const [frame, setFrame] = useState<Frame | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!frameId || !size || !photoUrl || !user) {
      router.push("/frames");
      return;
    }

    fetch("http://localhost:8000/api/frames")
      .then((res) => res.json())
      .then((data) => {
        const found = data.find((f: Frame) => f.id === frameId);
        if (found) setFrame(found);
        setLoading(false);
      });
  }, [frameId, size, photoUrl, user, router]);

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("http://localhost:8000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          customer_name: customerName,
          phone,
          address,
          email,
          frame_id: frameId,
          size: size,
          uploaded_image_url: photoUrl,
          adjust_scale: scale,
          adjust_x: adjust_x,
          adjust_y: adjust_y,
        }),
      });
      
      if (res.ok) {
        // Redirect to success page
        const orderUrl = new URL(window.location.origin + "/order/success");
        orderUrl.searchParams.set("name", customerName);
        orderUrl.searchParams.set("email", email || phone);
        router.push(orderUrl.pathname + orderUrl.search);
      } else {
        throw new Error("Order failed");
      }
    } catch {
      alert("Failed to place order.");
      setSubmitting(false);
    }
  };

  if (loading || !frame) return <div className="flex justify-center items-center min-h-[60vh]"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-800" /></div>;

  const getFrameStyle = (sizeStr: string | null) => {
    if (!sizeStr) return { aspectRatio: "4/3", maxWidth: "100%" };
    const [w, h] = sizeStr.toLowerCase().split("x").map(Number);
    if (w && h) {
      const maxDim = Math.max(w, h);
      const scale = Math.min(1, 0.45 + (maxDim / 40) * 0.55);
      return { 
        aspectRatio: `${w}/${h}`,
        maxWidth: `${100 * scale}%`
      };
    }
    return { aspectRatio: "4/3", maxWidth: "100%" };
  };

  const borderClass = frame.material === "Wood" ? "border-[#5c4033]" : frame.material === "Metal" ? "border-slate-800" : "border-gray-100";
  const shadowClass = frame.type === "Shadow Box" ? "shadow-[inset_0_20px_20px_rgba(0,0,0,0.5)]" : "shadow-[inset_0_10px_10px_rgba(0,0,0,0.2)]";

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-10 h-10 rounded-full bg-amber-900 text-white flex items-center justify-center font-bold">1</div>
        <div className="h-0.5 w-16 bg-amber-900"></div>
        <div className="w-10 h-10 rounded-full bg-amber-900 text-white flex items-center justify-center font-bold">2</div>
        <div className="h-0.5 w-16 bg-amber-900"></div>
        <div className="w-10 h-10 rounded-full bg-amber-900 text-white flex items-center justify-center font-bold ring-4 ring-amber-200">3</div>
      </div>

      <div className="flex flex-col xl:flex-row gap-10">
        <div className="w-full xl:w-[460px]">
          <div className="bg-white rounded-2xl shadow-sm border border-amber-100 p-6 sticky top-24">
            <h3 className="text-lg font-bold text-amber-900 mb-4 flex items-center gap-2"><Package className="w-5 h-5"/> Order Summary</h3>
            
            <div className="w-full flex justify-center mb-6 py-4 bg-gradient-to-br from-[#F5ECE0] to-[#EDE0CE] rounded-xl shadow-inner border border-amber-200">
              {frame.image_url ? (
                /* ── Real frame photo ── */
                <div
                  className={`relative overflow-hidden transition-all duration-700`}
                  style={{ width: "100%", ...getFrameStyle(size) }}
                >
                  <div className="absolute overflow-hidden bg-white/50 shadow-inner" style={{ top: `${frame.inset_y ?? frame.inset ?? 18}%`, bottom: `${frame.inset_y ?? frame.inset ?? 18}%`, left: `${frame.inset_x ?? frame.inset ?? 18}%`, right: `${frame.inset_x ?? frame.inset ?? 18}%` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photoUrl!}
                      alt="Preview"
                      className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                      style={{
                        transform: `translate(${adjust_x}px, ${adjust_y}px) scale(${scale})`,
                        transformOrigin: "center center"
                      }}
                    />
                  </div>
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
                /* ── CSS border fallback ── */
                <div
                  className={`relative border-[16px] ${borderClass} ${shadowClass} overflow-hidden transition-all duration-700 bg-amber-50`}
                  style={{ width: "100%", ...getFrameStyle(size) }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoUrl!}
                    alt="Preview"
                    className="absolute inset-0 w-full h-full object-cover block pointer-events-none"
                    style={{
                      transform: `translate(${adjust_x}px, ${adjust_y}px) scale(${scale})`,
                      transformOrigin: "center center"
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/[0.06] to-white/0 pointer-events-none" />
                </div>
              )}
            </div>
            
            <div className="space-y-2 text-sm text-amber-900">
              <div className="flex justify-between"><span className="text-amber-800/70">Frame</span><span className="font-semibold">{frame.name}</span></div>
              <div className="flex justify-between"><span className="text-amber-800/70">Size</span><span className="font-semibold">{size}</span></div>
              <div className="border-t border-amber-100 my-2 pt-2 flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>Rs. {frame.price.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1">
          <form onSubmit={handleOrderSubmit} className="bg-white rounded-2xl shadow-sm border border-amber-100 p-8">
            <h3 className="text-2xl font-bold text-amber-900 mb-6">Shipping Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-amber-900 mb-1.5">Full Name *</label>
                <input required type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-amber-200 bg-[#FFFBF3] focus:ring-2 focus:ring-amber-500/50 text-amber-900 text-sm" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-amber-900 mb-1.5">Phone Number *</label>
                  <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-amber-200 bg-[#FFFBF3] focus:ring-2 focus:ring-amber-500/50 text-amber-900 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-amber-900 mb-1.5">Email Address</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-amber-200 bg-[#FFFBF3] focus:ring-2 focus:ring-amber-500/50 text-amber-900 text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-amber-900 mb-1.5">Delivery Address *</label>
                <textarea required rows={3} value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-amber-200 bg-[#FFFBF3] focus:ring-2 focus:ring-amber-500/50 resize-none text-amber-900 text-sm" />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-8 py-4 bg-amber-900 text-white rounded-2xl font-bold text-lg hover:bg-amber-950 transition-all disabled:opacity-50 flex justify-center gap-2"
            >
              {submitting ? "Processing…" : <><ArrowRight className="w-5 h-5"/> Confirm & Place Order</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function OrderPage() {
  return (
    <div className="min-h-screen bg-[#FFFBF3]">
      <Suspense fallback={<div className="p-20 text-center text-amber-900">Loading checkout...</div>}>
        <OrderContent />
      </Suspense>
    </div>
  );
}
