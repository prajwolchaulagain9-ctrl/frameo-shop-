"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { Package, ArrowRight } from "lucide-react";

type Order = {
  id: string;
  frame_id: string;
  size: string;
  status: string;
  created_at: string;
  uploaded_image_url: string;
};

const STATUS_COLORS: Record<string, string> = {
  Pending:    "bg-amber-100 text-amber-800",
  Confirmed:  "bg-blue-100 text-blue-800",
  Processing: "bg-purple-100 text-purple-800",
  Completed:  "bg-green-100 text-green-800",
  Delivered:  "bg-emerald-100 text-emerald-800",
  Cancelled:  "bg-red-100 text-red-800",
};

export default function MyOrdersPage() {
  const { user, token } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"processing" | "history" | "cancelled">("processing");

  useEffect(() => {
    if (!user) { router.push("/login"); return; }
    fetch("http://localhost:8000/api/orders", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => { setOrders(data); setLoading(false); });
  }, [user, token, router]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#FFFBF3] py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-amber-900 mb-1">My Orders</h1>
          <p className="text-amber-800/60">Track all your frame orders in one place.</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-amber-800" />
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-2xl border border-amber-100 shadow-sm">
            <Package className="w-16 h-16 text-amber-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-amber-900 mb-2">No orders yet</h2>
            <p className="text-amber-800/60 mb-6">Start by browsing our frame catalog.</p>
            <Link
              href="/frames"
              className="inline-flex items-center gap-2 px-6 py-3 bg-amber-900 text-white rounded-xl font-bold hover:bg-amber-950 transition-colors"
            >
              Browse Frames <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Filters */}
            <div className="flex gap-2 mb-6 p-1.5 bg-white rounded-xl border border-amber-100 shadow-sm w-fit">
              <button
                onClick={() => setFilter("processing")}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filter === "processing" ? "bg-amber-100 text-amber-900" : "text-amber-800/60 hover:text-amber-900 hover:bg-amber-50"}`}
              >
                Processing
              </button>
              <button
                onClick={() => setFilter("history")}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filter === "history" ? "bg-amber-100 text-amber-900" : "text-amber-800/60 hover:text-amber-900 hover:bg-amber-50"}`}
              >
                History
              </button>
              <button
                onClick={() => setFilter("cancelled")}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filter === "cancelled" ? "bg-amber-100 text-amber-900" : "text-amber-800/60 hover:text-amber-900 hover:bg-amber-50"}`}
              >
                Cancelled
              </button>
            </div>

            <div className="space-y-4">
              {orders
                .filter((order) => {
                  if (filter === "processing") return ["Pending", "Confirmed", "Processing"].includes(order.status);
                  if (filter === "history") return ["Completed", "Delivered"].includes(order.status);
                  if (filter === "cancelled") return order.status === "Cancelled";
                  return true;
                })
                .map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-amber-100 shadow-sm p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4"
              >
                {/* Thumbnail */}
                <a href={order.uploaded_image_url} target="_blank" rel="noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={order.uploaded_image_url}
                    alt="Order thumbnail"
                    className="w-20 h-20 object-cover rounded-xl border-2 border-amber-200 shrink-0 hover:opacity-80 transition-opacity"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                </a>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap gap-2 items-center mb-1">
                    <span className="font-mono text-xs text-gray-400">#{order.id.slice(0, 8)}</span>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-700"}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">
                    Frame ID: <strong>{order.frame_id}</strong> · Size: <strong>{order.size}</strong>
                  </p>
                  <p className="text-xs text-gray-400">
                    Placed on {new Date(order.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
            
            {orders.filter((order) => {
                  if (filter === "processing") return ["Pending", "Confirmed", "Processing"].includes(order.status);
                  if (filter === "history") return ["Completed", "Delivered"].includes(order.status);
                  if (filter === "cancelled") return order.status === "Cancelled";
                  return true;
            }).length === 0 && (
              <div className="text-center py-12 text-amber-800/60">
                No {filter} orders found.
              </div>
            )}
          </div>
          </>
        )}
      </div>
    </div>
  );
}
