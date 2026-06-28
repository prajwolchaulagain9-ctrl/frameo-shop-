"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ArrowLeft, X, Upload } from "lucide-react";


export default function AddFramePage() {
  const router = useRouter();
  const { token } = useAuth();
  
  const [frameTypes, setFrameTypes] = useState(["Wooden", "Metal", "Acrylic", "Canvas"]);
  const [isAddingType, setIsAddingType] = useState(false);
  const [newTypeInput, setNewTypeInput] = useState("");
  const [form, setForm] = useState({ name: "", type: "Wooden", description: "", price: "" as number | string, sizes: ["8x10"] as string[], image_url: "", inset_x: 18, inset_y: 18, frame_scale_x: 1.0, frame_scale_y: 1.0 });
  const [sizeInput, setSizeInput] = useState("");
  const [loading, setLoading] = useState(false);

  const addSize = () => {
    const s = sizeInput.trim().toLowerCase().replace(/[\*×]/g, 'x').replace(/\s+/g, '');
    if (s && !form.sizes.includes(s)) setForm(p => ({ ...p, sizes: [...p.sizes, s] }));
    setSizeInput("");
  };

  const handleAddNewType = () => {
    const trimmed = newTypeInput.trim();
    if (trimmed && !frameTypes.includes(trimmed)) {
      setFrameTypes(prev => [...prev, trimmed]);
      setForm(p => ({...p, type: trimmed}));
    } else if (trimmed && frameTypes.includes(trimmed)) {
      setForm(p => ({...p, type: trimmed}));
    }
    setIsAddingType(false);
    setNewTypeInput("");
  };

  const removeSize = (s: string) => setForm(p => ({ ...p, sizes: p.sizes.filter(x => x !== s) }));

  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Upload failed");
      }
      const data = await res.json();
      setForm(p => ({ ...p, image_url: "http://localhost:8000" + data.image_url }));
    } catch (err: any) {
      alert(err.message || "Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form, price: parseFloat(form.price as string) || 0 };
      const res = await fetch("http://localhost:8000/api/frames", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Failed to create frame");
      }
      router.push("/admin/frames");
    } catch (err: any) {
      alert(err.message || "Failed to save frame.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Catalog
      </button>

      <h1 className="text-2xl font-bold text-gray-900 mb-8">Add New Frame</h1>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1.5">Frame Name</label>
          <input required type="text" value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-900 focus:ring-2 focus:ring-amber-500/50 outline-none" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1.5">Frame Type</label>
          {isAddingType ? (
            <div className="flex gap-2">
              <input 
                type="text"
                autoFocus
                placeholder="e.g. Vintage, Glass"
                value={newTypeInput}
                onChange={e => setNewTypeInput(e.target.value)}
                onKeyDown={e => {if (e.key === 'Enter') { e.preventDefault(); handleAddNewType(); }}}
                className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-900 focus:ring-2 focus:ring-amber-500/50 outline-none"
              />
              <button type="button" onClick={handleAddNewType} className="px-4 py-2 bg-amber-600 text-white rounded-xl text-sm font-semibold hover:bg-amber-700">Save</button>
              <button type="button" onClick={() => setIsAddingType(false)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-200"><X className="w-4 h-4"/></button>
            </div>
          ) : (
            <div className="flex gap-2">
              <select 
                value={form.type} 
                onChange={e => setForm(p => ({...p, type: e.target.value}))} 
                className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-900 focus:ring-2 focus:ring-amber-500/50 outline-none"
              >
                {frameTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <button 
                type="button" 
                onClick={() => setIsAddingType(true)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-200 whitespace-nowrap"
              >
                + Add New
              </button>
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1.5">Description</label>
          <textarea rows={3} value={form.description} onChange={e => setForm(p => ({...p, description: e.target.value}))} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-900 focus:ring-2 focus:ring-amber-500/50 outline-none resize-none" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1.5">Price (Rs)</label>
          <input required type="number" min="0" step="0.01" value={form.price} onChange={e => setForm(p => ({...p, price: e.target.value}))} className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-900 focus:ring-2 focus:ring-amber-500/50 outline-none" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1.5">Available Sizes</label>
          <div className="flex gap-2 mb-3">
            <input type="text" placeholder="e.g. 8x10" value={sizeInput} onChange={e => setSizeInput(e.target.value.toLowerCase().replace(/[\*×]/g, 'x'))} onKeyDown={e => {if(e.key==='Enter') {e.preventDefault(); addSize();}}} className="flex-1 px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-900 focus:ring-2 focus:ring-amber-500/50 outline-none" />
            <button type="button" onClick={addSize} className="px-4 py-2 bg-amber-100 text-amber-900 rounded-xl text-sm font-semibold hover:bg-amber-200">Add</button>
          </div>
          <p className="text-xs text-gray-500 mb-3 -mt-1">Tip: Just use the normal letter "x" on your keyboard (e.g. 16x20).</p>
          <div className="flex flex-wrap gap-2">
            {form.sizes.map(s => (
              <span key={s} className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg">
                {s} <button type="button" onClick={() => removeSize(s)} className="text-amber-600 hover:text-red-600"><X className="w-3 h-3"/></button>
              </span>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1.5">Frame Image</label>
          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleUpload} />
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if(f) uploadFile(f); }}
            className={`cursor-pointer w-full py-8 border-2 border-dashed rounded-xl text-center transition-all ${dragOver ? "border-amber-500 bg-amber-50" : "border-gray-300 hover:border-amber-500 hover:bg-amber-50"}`}
          >
            <Upload className="w-8 h-8 text-amber-600 mx-auto mb-2" />
            <p className="text-gray-600 font-medium text-sm">Click or Drag to Upload Frame Image</p>
          </div>
          {form.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.image_url} alt="Frame preview" className="mt-3 max-w-[200px] h-auto rounded-lg border border-gray-200" />
          )}
        </div>

        {/* Inset calibration */}
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1">Photo Opening Inset</label>
          <p className="text-xs text-gray-500 mb-4">Drag the sliders until the highlighted area perfectly matches the inner opening of your frame image.</p>

          <div className="space-y-4">
            {/* Horizontal */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-gray-600">Horizontal (Left / Right)</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number" min={0} max={45} step={0.5}
                    value={form.inset_x}
                    onChange={e => setForm(p => ({...p, inset_x: Math.min(45, Math.max(0, parseFloat(e.target.value) || 0))}))}
                    className="w-16 px-2 py-0.5 border border-amber-300 rounded-lg text-xs text-center text-amber-700 font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                  <span className="text-xs text-gray-400">%</span>
                </div>
              </div>
              <input
                type="range" min={0} max={45} step={0.5}
                value={form.inset_x}
                onChange={e => setForm(p => ({...p, inset_x: parseFloat(e.target.value)}))}
                className="w-full accent-amber-700 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                <span>0% (no border)</span><span>45% (thick)</span>
              </div>
            </div>

            {/* Vertical */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-gray-600">Vertical (Top / Bottom)</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number" min={0} max={45} step={0.5}
                    value={form.inset_y}
                    onChange={e => setForm(p => ({...p, inset_y: Math.min(45, Math.max(0, parseFloat(e.target.value) || 0))}))}
                    className="w-16 px-2 py-0.5 border border-amber-300 rounded-lg text-xs text-center text-amber-700 font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                  <span className="text-xs text-gray-400">%</span>
                </div>
              </div>
              <input
                type="range" min={0} max={45} step={0.5}
                value={form.inset_y}
                onChange={e => setForm(p => ({...p, inset_y: parseFloat(e.target.value)}))}
                className="w-full accent-amber-700 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                <span>0% (no border)</span><span>45% (thick)</span>
              </div>
            </div>

            {/* Frame Image Scale — Horizontal */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-gray-600">Frame Scale — Horizontal</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number" min={0.5} max={2.0} step={0.01}
                    value={form.frame_scale_x}
                    onChange={e => setForm(p => ({...p, frame_scale_x: Math.min(2.0, Math.max(0.5, parseFloat(e.target.value) || 1.0))}))}
                    className="w-16 px-2 py-0.5 border border-blue-300 rounded-lg text-xs text-center text-blue-700 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                  <span className="text-xs text-gray-400">×</span>
                </div>
              </div>
              <input
                type="range" min={0.5} max={2.0} step={0.01}
                value={form.frame_scale_x}
                onChange={e => setForm(p => ({...p, frame_scale_x: parseFloat(e.target.value)}))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                <span>0.5×</span><span>2.0×</span>
              </div>
            </div>

            {/* Frame Image Scale — Vertical */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-gray-600">Frame Scale — Vertical</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number" min={0.5} max={2.0} step={0.01}
                    value={form.frame_scale_y}
                    onChange={e => setForm(p => ({...p, frame_scale_y: Math.min(2.0, Math.max(0.5, parseFloat(e.target.value) || 1.0))}))}
                    className="w-16 px-2 py-0.5 border border-blue-300 rounded-lg text-xs text-center text-blue-700 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                  <span className="text-xs text-gray-400">×</span>
                </div>
              </div>
              <input
                type="range" min={0.5} max={2.0} step={0.01}
                value={form.frame_scale_y}
                onChange={e => setForm(p => ({...p, frame_scale_y: parseFloat(e.target.value)}))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                <span>0.5×</span><span>2.0×</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-1">Scale up to cover the white padding around the frame image.</p>
            </div>
          </div>

          {/* Live preview */}
          <div className="mt-4">
            {form.image_url ? (
              <div className="flex justify-center bg-gray-100 rounded-xl p-4">
                <div className="relative overflow-hidden bg-white rounded shadow" style={{ width: "220px", height: "165px" }}>
                  <div
                    className="absolute bg-amber-50 border border-dashed border-amber-300 flex items-center justify-center"
                    style={{
                      top: `${form.inset_y}%`,
                      bottom: `${form.inset_y}%`,
                      left: `${form.inset_x}%`,
                      right: `${form.inset_x}%`,
                    }}
                  >
                    <span className="text-[10px] text-amber-400 font-medium">Photo area</span>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={form.image_url}
                    alt="Inset preview"
                    className="absolute inset-0 w-full h-full pointer-events-none z-10"
                    style={{ objectFit: "fill", mixBlendMode: "multiply", transform: `scaleX(${form.frame_scale_x}) scaleY(${form.frame_scale_y})`, transformOrigin: "center center" }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-400 italic">Upload a frame image above to see the live inset preview here.</p>
            )}
          </div>
        </div>

        <button type="submit" disabled={loading} className="w-full py-4 bg-amber-900 text-white rounded-xl font-bold hover:bg-amber-950 disabled:opacity-50">
          {loading ? "Saving..." : "Create Frame"}
        </button>
      </form>
    </div>
  );
}
