"use client";
 
import React, { useState } from "react";
import { FaFacebookF, FaInstagram, FaTwitter, FaLinkedinIn } from "react-icons/fa";
import { Mail, ArrowRight, Loader2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
 
const Footer = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
 
  // Consistent Toast Style
  const toastStyle = {
    fontFamily: "'Inter', system-ui, sans-serif",
    borderRadius: "14px",
    padding: "16px 20px",
    boxShadow: "0 15px 30px rgba(0, 0, 0, 0.25)",
    backdropFilter: "blur(14px)",
    width: "340px",
    maxWidth: "92vw",
    border: "1px solid rgba(255,255,255,0.1)",
  };
 
  const handleSubscribe = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
 
    if (!email) {
      toast.error("Please enter your email address", {
        duration: 3000,
        style: { ...toastStyle, borderLeft: "6px solid #ef4444" },
        icon: "⚠️",
      });
      return;
    }
 
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address", {
        duration: 3000,
        style: { ...toastStyle, borderLeft: "6px solid #ef4444" },
        icon: "⚠️",
      });
      return;
    }
 
    setIsLoading(true);
 
    // Show Loading Toast
    const loadingToast = toast.loading("Subscribing you...", {
      style: {
        ...toastStyle,
        borderLeft: "6px solid #3b82f6",
      },
      icon: <Loader2 className="w-5 h-5 animate-spin" />,
    });
 
    try {
      // Simulate API call (replace with real API later)
      await new Promise(resolve => setTimeout(resolve, 1800));
 
      // Dismiss loading and show success
      toast.dismiss(loadingToast);
     
      toast.success("Thank you! You've been subscribed successfully ✨", {
        duration: 4000,
        style: {
          ...toastStyle,
          borderLeft: "6px solid #22c55e",
        },
        icon: "🎉",
      });
 
      console.log("Subscribed:", email);
      setEmail("");
 
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error("Something went wrong. Please try again.", {
        duration: 4000,
        style: { ...toastStyle, borderLeft: "6px solid #ef4444" },
        icon: "❌",
      });
    } finally {
      setIsLoading(false);
    }
  };
 
  return (
    <footer className="relative bg-[#0A1428] text-white overflow-hidden">
     
      {/* Toaster - Top Right Corner */}
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={20}
        containerStyle={{
          top: 24,
          right: 24,
        }}
      />
 
      {/* Background Gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(at_top_right,#1e40af_0%,transparent_50%)]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(at_bottom_left,#1e3a8a_0%,transparent_60%)]"></div>
 
      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 pt-20 pb-12">
       
        {/* Newsletter Section */}
        <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 lg:p-12 mb-20 shadow-2xl">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="max-w-lg">
              <div className="inline-flex items-center gap-2 bg-blue-500/10 text-blue-400 text-xs font-medium tracking-[2px] px-5 py-2 rounded-full mb-5">
                NEWSLETTER
              </div>
              <h3 className="text-3xl lg:text-4xl font-semibold leading-tight mb-4">
                Stay ahead with Maestra Vibes
              </h3>
              <p className="text-gray-300 text-[17px]">
                Get exclusive insights, project updates, and industry trends delivered straight to your inbox.
              </p>
            </div>
 
            <div className="flex w-full lg:w-auto gap-3">
              <div className="flex-1 lg:w-96 bg-white/10 border border-white/30 focus-within:border-blue-500 rounded-2xl px-6 py-5 flex items-center transition-all duration-300">
                <Mail className="w-5 h-5 text-blue-300 mr-4 flex-shrink-0" />
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  className="bg-transparent w-full text-white placeholder:text-gray-400 focus:outline-none text-base disabled:opacity-70"
                />
              </div>
 
              <button
                onClick={handleSubscribe}
                disabled={isLoading}
                className="px-9 py-5 bg-[#0A66C2] hover:bg-blue-600 disabled:bg-blue-700 rounded-2xl font-semibold flex items-center gap-3 transition-all hover:scale-105 active:scale-95 whitespace-nowrap disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Subscribing...
                  </>
                ) : (
                  <>
                    Subscribe
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
 
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-y-14 lg:gap-8">
          <div className="lg:col-span-5">
            <h1 className="text-4xl font-bold tracking-tighter mb-6">
              <span className="text-[#0A66C2]">MAESTRA</span> Vibes
            </h1>
            <p className="text-lg text-gray-300 max-w-md leading-relaxed">
              Crafting exceptional digital experiences that help ambitious businesses grow and stand out.
            </p>
 
            <div className="mt-12 flex gap-4">
              {[FaFacebookF, FaInstagram, FaTwitter, FaLinkedinIn].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white/10 border border-white/20 hover:bg-[#0A66C2] hover:border-[#0A66C2] hover:scale-110 transition-all duration-300"
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>
 
          <div className="lg:col-span-2">
            <h4 className="font-semibold text-lg mb-6">Company</h4>
            <ul className="space-y-4 text-gray-300">
              {["Home", "About Us", "Our Projects", "Careers", "Contact"].map((item) => (
                <li key={item}>
                  <a href="#" className="hover:text-white transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>
 
          <div className="lg:col-span-2">
            <h4 className="font-semibold text-lg mb-6">Services</h4>
            <ul className="space-y-4 text-gray-300">
              {["Web Development", "UI/UX Design", "Mobile Apps", "Branding", "SEO & Marketing", "Consulting"].map((item) => (
                <li key={item}>
                  <a href="#" className="hover:text-white transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>
 
          <div className="lg:col-span-3">
            <h4 className="font-semibold text-lg mb-6">Get in Touch</h4>
            <div className="space-y-6 text-gray-300">
              <div>
                <p className="text-sm text-gray-400">Phone</p>
                <a href="tel:+923001234567" className="hover:text-white">+xx-xxx-xxxx</a>
              </div>
              <div>
                <p className="text-sm text-gray-400">Email</p>
                <a href="mailto:hello@maestravibes.com" className="hover:text-white">Maestravibe@gmail.com</a>
              </div>
              <div>
                <p className="text-sm text-gray-400">Location</p>
                <p>Wallace AveBronx, NY, USA</p>
              </div>
            </div>
          </div>
        </div>
 
        {/* Bottom Bar */}
        <div className="mt-20 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
          <p>© 2026 Maestra Vibes. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Cookies</a>
          </div>
          <p className="text-xs">Made with ❤️ in Wallace AveBronx, NY, USA</p>
        </div>
      </div>
    </footer>
  );
};
 
export default Footer;