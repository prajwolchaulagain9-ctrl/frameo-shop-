"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";

type Frame = {
  id: string;
  name: string;
  type: string;
  description: string;
  price: number;
  sizes: string[];
  image_url?: string;
};

export default function AdminFramesPage() {
  const { token } = useAuth();
  const [frames, setFrames] = useState<Frame[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFrames = () => {
    fetch("http://localhost:8000/api/frames")
      .then(res => res.json())
      .then(data => {
        setFrames(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchFrames();
  }, []);

  const deleteFrame = async (id: string) => {
    if (!confirm("Delete this frame permanently?")) return;
    await fetch(`http://localhost:8000/api/frames/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchFrames();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Frame Catalog</h1>
        <Link
          href="/admin/frames/new"
          className="flex items-center gap-2 px-5 py-2.5 bg-amber-900 text-white rounded-xl text-sm font-bold hover:bg-amber-950 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Frame
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading frames...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {frames.map((f) => (
            <div key={f.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col">
              <div className="flex justify-between items-start mb-3">
                <div className="flex gap-3">
                  {f.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={f.image_url} alt="" className="w-12 h-12 rounded-lg object-cover bg-gray-100" />
                  )}
                  <div>
                    <h3 className="font-bold text-gray-900">{f.name}</h3>
                    <span className="text-xs text-amber-700 font-medium">{f.type}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link href={`/admin/frames/${f.id}`} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors">
                    <Pencil className="w-4 h-4" />
                  </Link>
                  <button onClick={() => deleteFrame(f.id)} className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-500 mb-3 line-clamp-2">{f.description}</p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {f.sizes.map((s) => (
                  <span key={s} className="text-xs px-2 py-0.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-md">{s}</span>
                ))}
              </div>
              <div className="mt-auto pt-3 border-t border-gray-100">
                <span className="font-bold text-gray-900">Rs. {f.price.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
