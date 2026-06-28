"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Package, Clock, CheckCircle, TrendingUp, Users, AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { apiUrl, authHeaders } from "@/lib/api";

type Stats = {
  total_orders: number;
  pending: number;
  processing: number;
  completed: number;
  total_customers: number;
};

type Order = {
  id: string;
  customer_name: string;
  status: string;
  created_at: string;
};

export default function AdminDashboardHome() {
  const { token } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    const headers = authHeaders(token);

    Promise.all([
      fetch(apiUrl("/api/admin/stats"), { headers }).then(r => r.json()),
      fetch(apiUrl("/api/orders"), { headers }).then(r => r.json()),
    ])
      .then(([statsData, ordersData]) => {
        setStats(statsData);
        if (Array.isArray(ordersData)) {
          const sorted = ordersData.sort(
            (a: any, b: any) =>
              new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
          setRecentOrders(sorted.slice(0, 5));
        }
      })
      .catch(() => setError("Failed to load dashboard data. Is the server running?"))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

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
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Dashboard Overview</h1>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {[
            { label: "Total Orders", value: stats.total_orders, icon: Package, color: "bg-blue-100 text-blue-600" },
            { label: "Pending", value: stats.pending, icon: Clock, color: "bg-amber-100 text-amber-600" },
            { label: "Processing", value: stats.processing, icon: TrendingUp, color: "bg-purple-100 text-purple-600" },
            { label: "Completed", value: stats.completed, icon: CheckCircle, color: "bg-green-100 text-green-600" },
            { label: "Customers", value: stats.total_customers, icon: Users, color: "bg-rose-100 text-rose-600" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">{label}</p>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recent Orders Widget */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
          <Link href="/admin/orders" className="text-amber-700 text-sm font-semibold hover:underline">
            View All →
          </Link>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Order ID</th>
              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {recentOrders.length === 0 ? (
              <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-400">No orders yet.</td></tr>
            ) : recentOrders.map(order => (
              <tr key={order.id} className="hover:bg-gray-50/50">
                <td className="px-6 py-4 font-mono text-xs text-gray-500">{order.id.slice(0, 8)}…</td>
                <td className="px-6 py-4 font-medium text-gray-900">{order.customer_name}</td>
                <td className="px-6 py-4 text-gray-500 text-xs">{new Date(order.created_at).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                    {order.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
