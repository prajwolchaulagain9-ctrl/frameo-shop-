"use client";

import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { CheckCircle } from "lucide-react";
import { Suspense } from "react";

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const name = searchParams.get("name") || "Customer";
  const email = searchParams.get("email");

  return (
    <div className="min-h-[80vh] bg-[#FFFBF3] flex items-center justify-center px-4">
      <div className="max-w-lg text-center bg-white p-10 rounded-3xl shadow-sm border border-amber-100">
        <div className="relative w-40 h-40 mx-auto mb-8 rounded-full overflow-hidden shadow-xl border-4 border-white">
          <Image src="/assets/gallery-room.jpg" alt="success" fill className="object-cover" />
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <CheckCircle className="w-16 h-16 text-green-400" />
          </div>
        </div>
        
        <h1 className="text-3xl font-extrabold text-amber-900 mb-4">Order Confirmed! 🎉</h1>
        
        <p className="text-lg text-amber-800/80 mb-8 leading-relaxed">
          Thank you, <strong className="text-amber-900">{name}</strong>. Your custom frame is now in production. 
          {email && <> We will send updates to <strong>{email}</strong>.</>}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => router.push("/my-orders")}
            className="px-6 py-3 bg-amber-100 text-amber-900 rounded-xl font-bold hover:bg-amber-200 transition-colors"
          >
            Track Order
          </button>
          <button
            onClick={() => router.push("/frames")}
            className="px-6 py-3 bg-amber-900 text-white rounded-xl font-bold hover:bg-amber-950 transition-colors shadow-md"
          >
            Browse More Frames
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="p-20 text-center">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
