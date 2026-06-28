"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { Eye, EyeOff, LogIn } from "lucide-react";

export default function LoginPage() {
  const { login, user } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      router.push(user.role === "admin" ? "/admin" : "/");
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left: Image panel */}
      <div className="hidden lg:block relative w-1/2">
        <Image
          src="/assets/gallery-room.jpg"
          alt="Gallery wall"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30 flex flex-col justify-end p-16">
          <h2 className="text-4xl font-extrabold text-white mb-3 leading-tight">
            Frame your<br />perfect moments.
          </h2>
          <p className="text-white/70 text-lg">
            Sign in to browse frames, upload photos, and track your orders.
          </p>
        </div>
      </div>

      {/* Right: Form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-16 bg-[#FFFBF3]">
        <div className="w-full max-w-md">
          {/* Brand */}
          <Link href="/" className="inline-block mb-10">
            <span className="text-2xl font-extrabold text-amber-900 tracking-tight">
              Frame<span className="text-amber-500">Studio</span>
            </span>
          </Link>

          <h1 className="text-3xl font-bold text-amber-900 mb-2">Welcome back</h1>
          <p className="text-amber-800/60 mb-8">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-amber-700 font-semibold hover:underline">
              Create one free
            </Link>
          </p>

          {/* Admin hint */}
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
            <strong>Admin demo:</strong> admin@framestudio.com / admin123
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-amber-900 mb-1.5">Email Address</label>
              <input
                required
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-amber-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 text-sm text-amber-900"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-amber-900 mb-1.5">Password</label>
              <div className="relative">
                <input
                  required
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-12 rounded-xl border border-amber-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 text-sm text-amber-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-amber-800/40 hover:text-amber-800 transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-amber-900 text-white rounded-xl font-bold text-base hover:bg-amber-950 transition-all shadow-lg hover:shadow-amber-900/30 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white/60" />
              ) : (
                <><LogIn className="w-5 h-5" /> Sign In</>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
