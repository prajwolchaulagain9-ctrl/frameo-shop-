"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { Search, AlertCircle, Loader2 } from "lucide-react";
import { apiUrl, authHeaders } from "@/lib/api";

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
};

const STATUS_COLORS: Record<string, string> = {
  Pending:    "bg-amber-100 text-amber-800",
  Confirmed:  "bg-blue-100 text-blue-800",
  Processing: "bg-purple-100 text-purple-800",
  Completed:  "bg-green-100 text-green-800",
  Delivered:  "bg-emerald-100 text-emerald-800",
  Cancelled:  "bg-red-100 text-red-800",
};

export default function AdminOrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = () => {
    setError("");
    fetch(apiUrl("/api/orders"), {
      headers: authHeaders(token)
    })
      .then(res => res.json())
      .then(data => {
        setOrders(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load orders. Is the server running?");
        setLoading(false);
      });
  };

  useEffect(() => {
    if (token) fetchOrders();
  }, [token]);

  const filteredOrders = orders.filter(o => 
    o.customer_name.toLowerCase().includes(search.toLowerCase()) || 
    o.id.toLowerCase().includes(search.toLowerCase())
  );

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle className="w-10 h-10 text-red-400 mb-4" />
        <p className="text-gray-600">{error}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Manage Orders</h1>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search orders..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-amber-500/50 outline-none w-64"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Order / Date</th>
              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4">Frame</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400"><Loader2 className="w-5 h-5 animate-spin inline-block" /></td></tr>
            ) : filteredOrders.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400">No orders found.</td></tr>
            ) : filteredOrders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-mono text-xs text-gray-500">{order.id.slice(0, 8)}…</div>
                  <div className="text-xs text-gray-400 mt-0.5">{new Date(order.created_at).toLocaleDateString()}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="font-semibold text-gray-900">{order.customer_name}</div>
                  <div className="text-xs text-gray-500">{order.phone}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-800">Frame ID: {order.frame_id}</div>
                  <div className="text-xs text-gray-500">{order.size}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-700"}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right flex justify-end gap-2">

                  <Link href={`/admin/orders/${order.id}`} className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-200">
                    Details
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
