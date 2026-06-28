"use client";

import { Mail, Phone, MapPin, Send } from "lucide-react";
import { useState } from "react";

// Inline SVGs for social icons not available in this lucide-react version
const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
  </svg>
);

const FacebookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
  </svg>
);

export default function ContactPage() {
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      alert("Thanks for your message! Our team will get back to you shortly.");
      (e.target as HTMLFormElement).reset();
      setSubmitting(false);
    }, 800);
  };
  return (
    <div className="min-h-screen bg-[#FFFBF3] py-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-extrabold text-amber-900 mb-4 tracking-tight">Get in Touch</h1>
          <p className="text-lg text-amber-800/70 max-w-2xl mx-auto">
            Have questions about our frames, a custom order, or a recent purchase? 
            Our team is here to help you display your memories perfectly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left: Contact Info */}
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-amber-100 flex flex-col justify-center h-full space-y-8">
              <h3 className="text-2xl font-bold text-amber-900">Contact Information</h3>
              
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-amber-700" />
                </div>
                <div>
                  <h4 className="font-bold text-amber-900 mb-1">Studio Address</h4>
                  <p className="text-amber-800/70 text-sm leading-relaxed">
                    123 Gallery Way, Art District<br />
                    Creative City, CA 90210
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-amber-700" />
                </div>
                <div>
                  <h4 className="font-bold text-amber-900 mb-1">Phone & WhatsApp</h4>
                  <p className="text-amber-800/70 text-sm">
                    +1 (555) 123-4567<br />
                    Mon-Fri, 9am - 6pm EST
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-amber-700" />
                </div>
                <div>
                  <h4 className="font-bold text-amber-900 mb-1">Email</h4>
                  <p className="text-amber-800/70 text-sm">
                    hello@framestudio.com<br />
                    support@framestudio.com
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-amber-100">
                <h4 className="font-bold text-amber-900 mb-4">Follow Our Work</h4>
                <div className="flex gap-4">
                  <a href="#" className="w-10 h-10 rounded-full bg-amber-100 hover:bg-amber-200 transition-colors flex items-center justify-center text-amber-800">
                    <InstagramIcon />
                  </a>
                  <a href="#" className="w-10 h-10 rounded-full bg-amber-100 hover:bg-amber-200 transition-colors flex items-center justify-center text-amber-800">
                    <FacebookIcon />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="bg-white p-8 md:p-10 rounded-3xl shadow-lg border border-amber-100 shadow-amber-900/5">
            <h3 className="text-2xl font-bold text-amber-900 mb-6">Send us a message</h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-amber-900 mb-1.5">First Name</label>
                  <input type="text" className="w-full px-4 py-3 rounded-xl border border-amber-200 bg-[#FFFBF3] focus:ring-2 focus:ring-amber-500/50 text-amber-900 placeholder:text-amber-900/40" placeholder="Jane" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-amber-900 mb-1.5">Last Name</label>
                  <input type="text" className="w-full px-4 py-3 rounded-xl border border-amber-200 bg-[#FFFBF3] focus:ring-2 focus:ring-amber-500/50 text-amber-900 placeholder:text-amber-900/40" placeholder="Doe" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-amber-900 mb-1.5">Email Address</label>
                <input type="email" className="w-full px-4 py-3 rounded-xl border border-amber-200 bg-[#FFFBF3] focus:ring-2 focus:ring-amber-500/50 text-amber-900 placeholder:text-amber-900/40" placeholder="jane@example.com" />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-amber-900 mb-1.5">Subject</label>
                <select className="w-full px-4 py-3 rounded-xl border border-amber-200 bg-[#FFFBF3] focus:ring-2 focus:ring-amber-500/50 text-amber-900">
                  <option>General Inquiry</option>
                  <option>Custom Order</option>
                  <option>Order Support</option>
                  <option>Partnership</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-amber-900 mb-1.5">Message</label>
                <textarea rows={4} className="w-full px-4 py-3 rounded-xl border border-amber-200 bg-[#FFFBF3] focus:ring-2 focus:ring-amber-500/50 resize-none text-amber-900 placeholder:text-amber-900/40" placeholder="How can we help you?"></textarea>
              </div>

              <button type="submit" disabled={submitting} className="w-full py-4 bg-amber-900 text-white rounded-xl font-bold hover:bg-amber-950 transition-all shadow-md flex justify-center items-center gap-2 disabled:opacity-70">
                {submitting ? "Sending..." : <>Send Message <Send className="w-4 h-4" /></>}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
