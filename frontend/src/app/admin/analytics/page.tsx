"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { TrendingUp, DollarSign, BarChart3, PieChart } from "lucide-react";

export default function AdminAnalyticsPage() {
  const { token } = useAuth();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    if (token) {
      fetch("http://localhost:8000/api/admin/stats", {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(setStats);
    }
  }, [token]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Analytics & Reporting</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-2 text-gray-500">
            <DollarSign className="w-5 h-5 text-emerald-500" /> Revenue (Estimated)
          </div>
          <div className="text-3xl font-bold text-gray-900">
            Rs. {(stats?.completed * 125 || 0).toLocaleString()}
          </div>
          <div className="text-xs text-emerald-600 mt-2 font-medium flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +12% this month
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-2 text-gray-500">
            <BarChart3 className="w-5 h-5 text-blue-500" /> Total Orders
          </div>
          <div className="text-3xl font-bold text-gray-900">
            {stats?.total_orders || 0}
          </div>
          <div className="text-xs text-blue-600 mt-2 font-medium flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +5% this month
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm h-80 flex flex-col">
          <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-gray-400" /> Orders over time</h3>
          <div className="flex-1 flex items-end gap-2 text-xs text-gray-400 justify-between">
            {[40, 70, 45, 90, 65, 85, 120].map((h, i) => (
              <div key={i} className="w-full flex flex-col items-center gap-2">
                <div className="w-full bg-blue-100 rounded-t-sm relative group">
                  <div className="absolute bottom-0 w-full bg-blue-500 rounded-t-sm transition-all" style={{height: `${h}%`}}></div>
                </div>
                <span>Day {i+1}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm h-80 flex flex-col">
          <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2"><PieChart className="w-4 h-4 text-gray-400" /> Popular Frame Types</h3>
          <div className="flex-1 flex items-center justify-center gap-8">
            {/* Fake Donut Chart */}
            <div className="w-32 h-32 rounded-full border-[16px] border-amber-900 border-r-amber-500 border-b-gray-200"></div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-amber-900"></div> Wooden (50%)</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-amber-500"></div> Metal (30%)</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-gray-200"></div> Other (20%)</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
