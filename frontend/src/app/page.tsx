"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Upload, Sparkles, CheckCircle2 } from "lucide-react";

export default function Home() {
  // When arriving from another page with a stored scroll target, scroll smoothly
  useEffect(() => {
    const target = sessionStorage.getItem("scrollTarget");
    if (target) {
      sessionStorage.removeItem("scrollTarget");
      // Small delay to ensure DOM is painted before scrolling
      setTimeout(() => {
        const el = document.getElementById(target);
        if (el) {
          const y = el.getBoundingClientRect().top + window.scrollY - 64;
          window.scrollTo({ top: y, behavior: "smooth" });
        }
      }, 100);
    }
  }, []);
  return (
    <div className="flex flex-col min-h-screen">

      {/* ─── HERO: Full-screen video background ─── */}
      <section className="relative w-full h-screen flex items-center justify-center overflow-hidden">

        {/* Background video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover scale-[1.35]"
          onTimeUpdate={(e) => {
            const video = e.target as HTMLVideoElement;
            // Hide the last 1.4 seconds of the video to avoid showing the recorded UI
            if (video.duration && video.currentTime > video.duration - 1.4) {
              video.currentTime = 0;
            }
          }}
        >
          <source src="/assets/frames-hero.mp4" type="video/mp4" />
        </video>

        {/* Dark overlay with warm gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70 z-10" />

        {/* Subtle grain texture overlay */}
        <div
          className="absolute inset-0 z-10 opacity-20 mix-blend-overlay"
          style={{ backgroundImage: "url('/assets/texture-blur.jpg')", backgroundSize: "cover" }}
        />

        {/* Hero content */}
        <div className="relative z-20 text-center text-white px-4 max-w-4xl mx-auto">
          <span className="inline-block mb-6 text-xs font-semibold tracking-[0.25em] uppercase text-amber-300 bg-amber-300/10 border border-amber-300/30 px-4 py-1.5 rounded-full backdrop-blur-sm">
            Premium Photo Framing Studio
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-none mb-6 drop-shadow-xl">
            Frame Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-amber-500">
              Perfect Memories
            </span>
          </h1>
          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload your photos, preview them in stunning frames, and we hand-craft 
            every piece to be ready to hang — delivered to your door.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/frames"
              className="inline-flex h-14 items-center justify-center rounded-full bg-amber-500 px-8 text-base font-bold text-black shadow-2xl transition-all hover:bg-amber-400 hover:scale-105"
            >
              Browse Frames
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex h-14 items-center justify-center rounded-full border border-white/40 px-8 text-base font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/10"
            >
              See How It Works
            </a>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 text-white/50 text-xs tracking-widest uppercase">
          <span>Scroll</span>
          <div className="w-px h-10 bg-white/30 animate-pulse" />
        </div>
      </section>

      {/* ─── GALLERY WALL SHOWCASE ─── */}
      <section id="featured" className="relative py-0 bg-[#111111] overflow-hidden">
        <div className="flex flex-col lg:flex-row min-h-[600px]">

          {/* Left: Image */}
          <div className="relative w-full lg:w-1/2 h-[400px] lg:h-auto overflow-hidden">
            <Image
              src="/assets/gallery-room.jpg"
              alt="Luxury gallery wall with framed photos in a premium living room"
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#111111] hidden lg:block" />
          </div>

          {/* Right: Text */}
          <div className="w-full lg:w-1/2 flex items-center justify-center px-8 py-20 lg:py-0 lg:pl-16 lg:pr-20">
            <div className="max-w-lg">
              <span className="text-xs font-semibold tracking-[0.2em] uppercase text-amber-400 mb-4 block">
                Gallery-Quality Results
              </span>
              <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-6">
                Transform Any Wall Into a Gallery
              </h2>
              <p className="text-white/60 text-lg leading-relaxed mb-8">
                Our frames are hand-selected for quality and crafted to museum-grade standards. 
                Whether it's a single portrait or an entire gallery wall — we bring your vision to life.
              </p>
              <div className="grid grid-cols-2 gap-4 mb-10">
                {["Wooden Frames", "Metal Frames", "Acrylic Frames", "Canvas Prints"].map((type) => (
                  <div key={type} className="flex items-center gap-2 text-white/70 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                    {type}
                  </div>
                ))}
              </div>
              <Link
                href="/frames"
                className="inline-flex items-center gap-2 text-amber-400 font-semibold hover:text-amber-300 transition-colors group"
              >
                View Our Collection
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section id="how-it-works" className="py-28 bg-[#FFFBF3]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-xs font-semibold tracking-[0.2em] uppercase text-amber-700 mb-3 block">Simple Process</span>
            <h2 className="text-4xl md:text-5xl font-bold text-amber-900">Three Steps to Perfect Art</h2>
            <p className="mt-4 text-amber-800/60 text-lg max-w-xl mx-auto">
              From upload to delivery — the easiest framing experience you'll ever have.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: <Upload className="w-8 h-8 text-amber-800" />,
                step: "01",
                title: "Upload Your Photo",
                desc: "Drag & drop or choose any JPG or PNG from your device. We validate resolution automatically."
              },
              {
                icon: <Sparkles className="w-8 h-8 text-amber-800" />,
                step: "02",
                title: "Preview in Any Frame",
                desc: "Instantly see how your photo looks inside each frame style. Pick the size that suits your wall."
              },
              {
                icon: <CheckCircle2 className="w-8 h-8 text-amber-800" />,
                step: "03",
                title: "We Deliver It",
                desc: "Place your order in seconds. We craft and ship your premium framed photo to your door."
              }
            ].map(({ icon, step, title, desc }) => (
              <div key={step} className="relative group bg-white rounded-3xl p-8 border border-amber-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
                <div className="absolute top-4 right-6 text-7xl font-black text-amber-100 select-none">{step}</div>
                <div className="w-16 h-16 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
                  {icon}
                </div>
                <h3 className="text-xl font-bold text-amber-900 mb-3">{title}</h3>
                <p className="text-amber-800/60 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 text-center">
            <Link
              href="/frames"
              className="inline-flex h-14 items-center justify-center rounded-full bg-amber-900 px-10 text-base font-bold text-white shadow-lg transition-all hover:bg-amber-950 hover:scale-105"
            >
              Start Framing Now
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── ABOUT SECTION ─── */}
      <section id="about" className="py-24 bg-white border-y border-amber-100">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="order-2 md:order-1 relative aspect-square rounded-3xl overflow-hidden shadow-2xl">
              <Image src="/assets/gallery-room.jpg" alt="About our studio" fill className="object-cover" />
              <div className="absolute inset-0 bg-amber-900/10 mix-blend-multiply" />
            </div>
            <div className="order-1 md:order-2 space-y-6">
              <span className="text-xs font-semibold tracking-[0.2em] uppercase text-amber-700 block">Our Story</span>
              <h2 className="text-4xl md:text-5xl font-bold text-amber-900 leading-tight">
                Crafting Memories Since 2026
              </h2>
              <p className="text-lg text-amber-800/70 leading-relaxed">
                At Frame Studio, we believe that every memory deserves a beautiful display. What started as a small workshop has grown into a premium digital framing service, combining traditional craftsmanship with modern technology.
              </p>
              <p className="text-lg text-amber-800/70 leading-relaxed">
                Our mission is to make custom framing accessible, intuitive, and exceptionally high quality. We source the finest materials and use museum-grade printing to ensure your art lasts a lifetime.
              </p>
              <div className="pt-4 flex items-center gap-8">
                <div>
                  <h4 className="text-3xl font-black text-amber-900">10k+</h4>
                  <p className="text-sm font-semibold text-amber-700/60 uppercase tracking-widest mt-1">Frames Crafted</p>
                </div>
                <div>
                  <h4 className="text-3xl font-black text-amber-900">5k+</h4>
                  <p className="text-sm font-semibold text-amber-700/60 uppercase tracking-widest mt-1">Happy Clients</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section id="testimonials" className="py-28 bg-amber-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-xs font-semibold tracking-[0.2em] uppercase text-amber-700 mb-3 block">Customer Reviews</span>
            <h2 className="text-4xl md:text-5xl font-bold text-amber-900">What People Are Saying</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              { text: "The quality of the wooden frame exceeded my expectations. The preview feature was incredibly accurate to the final product!", author: "Sarah Jenkins" },
              { text: "Fast shipping and secure packaging. My canvas print looks stunning in the living room. Will definitely order again.", author: "Michael Chen" },
              { text: "I've tried other framing sites but Frame Studio's quality is unmatched. The acrylic frame gave my photo such a modern touch.", author: "Emma Watson" }
            ].map((review, i) => (
              <div key={i} className="bg-white p-8 rounded-3xl shadow-sm border border-amber-100 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-amber-400 mb-6">
                    {/* Stars */}
                    {"★★★★★".split("").map((s, i) => <span key={i} className="text-xl">{s}</span>)}
                  </div>
                  <p className="text-amber-800/80 leading-relaxed text-lg mb-8 italic">"{review.text}"</p>
                </div>
                <p className="font-bold text-amber-900">— {review.author}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CONTACT ─── */}
      <section id="contact" className="py-24 bg-[#FDF8F0]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4 text-amber-900">Get in Touch</h2>
          <p className="mb-10 text-amber-800/60 text-lg max-w-md mx-auto">
            Have questions? Our framing experts are happy to help you choose the perfect frame.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <div className="p-6 bg-white rounded-2xl shadow-sm border border-[#E6D5C3] min-w-[250px]">
              <h4 className="font-bold text-amber-900 mb-2">📧 Email Us</h4>
              <p className="text-amber-800/80">support@framestudio.com</p>
            </div>
            <div className="p-6 bg-white rounded-2xl shadow-sm border border-[#E6D5C3] min-w-[250px]">
              <h4 className="font-bold text-amber-900 mb-2">📞 Call Us</h4>
              <p className="text-amber-800/80">+977 9800000000</p>
            </div>
            <div className="p-6 bg-white rounded-2xl shadow-sm border border-[#E6D5C3] min-w-[250px]">
              <h4 className="font-bold text-amber-900 mb-2">💬 WhatsApp</h4>
              <p className="text-amber-800/80">+977 9800000000</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
