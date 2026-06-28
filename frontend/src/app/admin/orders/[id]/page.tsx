"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ArrowLeft } from "lucide-react";

type Order = {
  id: string;
  customer_name: string;
  phone: string;
  address: string;
  email: string | null;
  frame_id: string;
  size: string;
  uploaded_image_url: string;
  status: string;
  created_at: string;
  adjust_scale?: number;
  adjust_x?: number;
  adjust_y?: number;
};

type Frame = {
  id: string;
  name: string;
  price: number;
  image_url?: string;
  type: string;
  material: string;
  inset_x?: number;
  inset_y?: number;
  inset?: number; // legacy fallback
  frame_scale_x?: number;
  frame_scale_y?: number;
};

const STATUS_COLORS: Record<string, string> = {
  Pending:    "bg-amber-100 text-amber-800",
  Confirmed:  "bg-blue-100 text-blue-800",
  Processing: "bg-purple-100 text-purple-800",
  Completed:  "bg-green-100 text-green-800",
  Delivered:  "bg-emerald-100 text-emerald-800",
  Cancelled:  "bg-red-100 text-red-800",
};

export default function OrderDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { token } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [frame, setFrame] = useState<Frame | null>(null);

  const fetchOrder = () => {
    fetch("http://localhost:8000/api/orders", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then((data: Order[]) => {
        const found = data.find(o => o.id === id);
        if (found) {
          setOrder(found);
          // Fetch frame details to render the preview
          fetch("http://localhost:8000/api/frames")
            .then(res => res.json())
            .then((frames: Frame[]) => {
              const frameFound = frames.find(f => f.id === found.frame_id);
              if (frameFound) setFrame(frameFound);
            });
        }
      });
  };

  useEffect(() => {
    if (token) fetchOrder();
  }, [token, id]);

  const updateStatus = async (status: string) => {
    await fetch(`http://localhost:8000/api/orders/${id}/status?status=${status}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchOrder();
  };

  const handleDownload = async () => {
    if (!order) return;
    try {
      const response = await fetch(order.uploaded_image_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      // Extract extension if possible, default to jpg
      const extMatch = order.uploaded_image_url.match(/\.(jpg|jpeg|png|webp|gif)/i);
      const ext = extMatch ? extMatch[1] : "jpg";
      a.download = `order_${order.id}_customer_upload.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to download image", err);
      window.open(order.uploaded_image_url, "_blank");
    }
  };

  if (!order) return <div className="p-10 text-center text-gray-500">Loading order...</div>;

  const getFrameStyle = (sizeStr: string) => {
    if (!sizeStr) return { aspectRatio: "4/3", maxWidth: "460px" };
    const [w, h] = sizeStr.toLowerCase().split("x").map(Number);
    if (w && h) {
      const maxDim = Math.max(w, h);
      const scale = Math.min(1, 0.45 + (maxDim / 40) * 0.55);
      return { 
        aspectRatio: `${w}/${h}`,
        maxWidth: `${460 * scale}px`
      };
    }
    return { aspectRatio: "4/3", maxWidth: "460px" };
  };

  const borderClass = frame?.material === "Wood" ? "border-[#5c4033]" : frame?.material === "Metal" ? "border-slate-800" : "border-gray-100";
  const shadowClass = frame?.type === "Shadow Box" ? "shadow-[inset_0_20px_20px_rgba(0,0,0,0.5)]" : "shadow-[inset_0_10px_10px_rgba(0,0,0,0.2)]";

  return (
    <div>
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </button>

      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Order Details</h1>
          <p className="font-mono text-sm text-gray-500">#{order.id}</p>
        </div>
        <div className="flex gap-2">
          {order.status === "Pending" && (
            <>
              <button onClick={() => updateStatus("Processing")} className="px-4 py-2 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 text-sm transition-colors shadow-sm">Start Processing</button>
              <button onClick={() => updateStatus("Cancelled")} className="px-4 py-2 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-red-100 hover:text-red-800 text-sm transition-colors shadow-sm">Cancel Order</button>
            </>
          )}
          {order.status === "Processing" && (
            <>
              <button onClick={() => updateStatus("Completed")} className="px-4 py-2 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 text-sm transition-colors shadow-sm">Mark Completed</button>
              <button onClick={() => updateStatus("Cancelled")} className="px-4 py-2 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-red-100 hover:text-red-800 text-sm transition-colors shadow-sm">Cancel Order</button>
            </>
          )}
          {order.status === "Completed" && (
            <button onClick={() => updateStatus("Delivered")} className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 text-sm transition-colors shadow-sm">Mark Delivered</button>
          )}
          
          <span className={`px-4 py-2 rounded-xl text-sm font-bold shadow-sm ${STATUS_COLORS[order.status]}`}>
            {order.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-8">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-4">Customer Info</h3>
            <dl className="space-y-3 text-sm">
              <div className="grid grid-cols-3"><dt className="text-gray-500">Name</dt><dd className="col-span-2 font-medium text-gray-900">{order.customer_name}</dd></div>
              <div className="grid grid-cols-3"><dt className="text-gray-500">Phone</dt><dd className="col-span-2 font-medium text-gray-900">{order.phone}</dd></div>
              <div className="grid grid-cols-3"><dt className="text-gray-500">Email</dt><dd className="col-span-2 font-medium text-gray-900">{order.email || 'N/A'}</dd></div>
              <div className="grid grid-cols-3"><dt className="text-gray-500">Address</dt><dd className="col-span-2 font-medium text-gray-900">{order.address}</dd></div>
            </dl>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-4">Order Info</h3>
            <dl className="space-y-3 text-sm">
              <div className="grid grid-cols-3"><dt className="text-gray-500">Date</dt><dd className="col-span-2 font-medium text-gray-900">{new Date(order.created_at).toLocaleString()}</dd></div>
              <div className="grid grid-cols-3"><dt className="text-gray-500">Frame ID</dt><dd className="col-span-2 font-medium text-gray-900">{order.frame_id}</dd></div>
              <div className="grid grid-cols-3"><dt className="text-gray-500">Size</dt><dd className="col-span-2 font-medium text-gray-900">{order.size}</dd></div>
            </dl>
          </div>
        </div>

        <div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-8">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-4">Customer Adjusted Print View</h3>
            <div className="bg-gray-100 rounded-xl p-6 border border-gray-200 flex justify-center overflow-x-auto">
              {frame?.image_url ? (
                /* ── Real frame photo ── */
                <div
                  className={`relative overflow-hidden transition-all duration-700 bg-white shadow-sm ring-1 ring-gray-200`}
                  style={{ width: "100%", ...getFrameStyle(order.size) }}
                >
                  <div className="absolute overflow-hidden bg-white/50 shadow-inner" style={{ top: `${frame.inset_y ?? frame.inset ?? 18}%`, bottom: `${frame.inset_y ?? frame.inset ?? 18}%`, left: `${frame.inset_x ?? frame.inset ?? 18}%`, right: `${frame.inset_x ?? frame.inset ?? 18}%` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={order.uploaded_image_url}
                      alt="Preview"
                      className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                      style={{
                        transform: `translate(${order.adjust_x || 0}px, ${order.adjust_y || 0}px) scale(${order.adjust_scale || 1})`,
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
                  className={`relative overflow-hidden bg-white shadow-sm border-[16px] ${borderClass} ${shadowClass}`} 
                  style={{ width: "100%", ...getFrameStyle(order.size) }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={order.uploaded_image_url} 
                    alt="Adjusted view" 
                    className="absolute inset-0 w-full h-full object-cover block pointer-events-none" 
                    style={{ 
                      transform: `translate(${order.adjust_x || 0}px, ${order.adjust_y || 0}px) scale(${order.adjust_scale || 1})`,
                      transformOrigin: "center center"
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/[0.06] to-white/0 pointer-events-none" />
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-3 text-center">
              Scale: {order.adjust_scale?.toFixed(2)}x | Pan: {order.adjust_x}px, {order.adjust_y}px
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-4">Original Uploaded File</h3>
            <div className="bg-gray-50 rounded-xl p-2 border border-gray-100 flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={order.uploaded_image_url} alt="Customer upload" className="max-w-full h-auto max-h-[300px] rounded-lg shadow-sm" />
            </div>
            <button 
              onClick={handleDownload}
              className="mt-4 w-full block text-center text-sm font-semibold text-blue-600 hover:bg-blue-50 py-2 rounded-lg transition-colors"
            >
              Download Original High-Res Image
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
