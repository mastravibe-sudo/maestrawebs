"use client";

import { Mail, Phone, LifeBuoy, CheckCircle, AlertCircle } from "lucide-react";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ContactPage() {
  const supabase = createClient();

  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [chatMessages, setChatMessages] = useState([
    { text: "Hello! How can we help you today?", isBot: true },
  ]);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{
    show: boolean;
    message: string;
    type: "success" | "error";
  }>({
    show: false,
    message: "",
    type: "success",
  });

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = "Please enter a valid email address";

    if (!formData.subject.trim()) newErrors.subject = "Subject is required";
    if (!formData.message.trim()) newErrors.message = "Please write your message";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 5000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      showToast("Please fix the errors in the form", "error");
      return;
    }

    setIsLoading(true);

    const { error } = await supabase.from("contacts").insert({
      full_name: formData.fullName,
      email: formData.email,
      phone: formData.phone || null,
      subject: formData.subject,
      message: formData.message,
    });

    setIsLoading(false);

    if (error) {
      showToast("Something went wrong. Please try again.", "error");
      return;
    }

    showToast("Your message has been sent successfully! We'll get back to you within 24 hours.", "success");

    setFormData({ fullName: "", email: "", phone: "", subject: "", message: "" });
    setErrors({});
  };

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return;

    setChatMessages(prev => [...prev, { text: chatMessage.trim(), isBot: false }]);
    const userMsg = chatMessage.trim();
    setChatMessage("");

    setTimeout(() => {
      const replies = [
        "Thank you for your message! Our team will get back to you shortly.",
        "Got it! Could you please share more details about your project?",
        "We're happy to help. One of our experts will assist you soon.",
        "Perfect! Let me check that for you.",
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];
      setChatMessages(prev => [...prev, { text: randomReply, isBot: true }]);
    }, 700);
  };

  return (
    <div className="bg-gradient-to-br from-zinc-50 via-white to-zinc-100  dark:from-zinc-950 dark:via-zinc-900 dark:to-black min-h-screen">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20 lg:py-28">

        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-20">
          <p className="uppercase tracking-[3px] text-blue-600 dark:text-blue-500 font-semibold text-sm mb-4">LET'S CONNECT</p>
          <h1 className="text-6xl md:text-7xl font-bold text-zinc-900 dark:text-white leading-[1.1] mb-6">
            Let’s Build the <span className="bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-400 bg-clip-text text-transparent">Future</span> Together
          </h1>
          <p className="text-xl text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto">
            Have a project in mind? We’d love to hear about it.
          </p>
        </div>

        {/* Form + Image */}
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 mb-20">

          {/* Form Side */}
          <div className="h-full">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-xl shadow-zinc-200/70 dark:shadow-black/40 p-10 lg:p-16 h-full flex flex-col">
              <form onSubmit={handleSubmit} className="space-y-9 flex-1 flex flex-col">
                {/* Form Fields */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 block">Full Name <span className="text-red-500">*</span></label>
                    <input type="text" name="fullName" value={formData.fullName} onChange={handleChange}
                      className="w-full px-6 py-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-2xl focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 outline-none transition-all text-base"
                      placeholder="John smith" />
                    {errors.fullName && <p className="text-red-500 text-sm mt-1.5">{errors.fullName}</p>}
                  </div>

                  <div>
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 block">Email Address <span className="text-red-500">*</span></label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange}
                      className="w-full px-6 py-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-2xl focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 outline-none transition-all text-base"
                      placeholder="you@company.com" />
                    {errors.email && <p className="text-red-500 text-sm mt-1.5">{errors.email}</p>}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 block">Phone Number</label>
                    <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                      className="w-full px-6 py-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-2xl focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 outline-none transition-all text-base"
                      placeholder="xxx-xxx-xxxx" />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 block">Subject <span className="text-red-500">*</span></label>
                    <input type="text" name="subject" value={formData.subject} onChange={handleChange}
                      className="w-full px-6 py-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-2xl focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 outline-none transition-all text-base"
                      placeholder="Website Development Project" />
                    {errors.subject && <p className="text-red-500 text-sm mt-1.5">{errors.subject}</p>}
                  </div>
                </div>

                <div className="flex-1">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 block">Your Message <span className="text-red-500">*</span></label>
                  <textarea name="message" value={formData.message} onChange={handleChange} rows={7}
                    className="w-full h-full min-h-[180px] px-6 py-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-3xl focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 outline-none resize-y transition-all text-base"
                    placeholder="Tell us more about your project, goals, and timeline..."></textarea>
                  {errors.message && <p className="text-red-500 text-sm mt-1.5">{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-semibold text-lg rounded-2xl shadow-xl shadow-blue-500/30 hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-70"
                >
                  {isLoading ? (
                    <>
                      <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Sending Your Message...
                    </>
                  ) : (
                    "Send Message"
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Image Side - Perfectly matched height with form */}
          <div className="hidden lg:block h-full">
            <div className="rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 dark:border-zinc-800 h-full">
              <img
                src="/imag/contact us (2).png"
                alt="Team"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Contact Cards Section */}
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-semibold text-center mb-10 text-zinc-900 dark:text-white">
            Other Ways to Reach Us
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Email Card */}
            <div className="group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 hover:border-blue-300 dark:hover:border-blue-700 transition-all hover:-translate-y-1 hover:shadow-xl shadow-sm flex flex-col h-full">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-14 h-14 bg-blue-100 dark:bg-blue-950 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                  <Mail className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-semibold text-zinc-900 dark:text-white">Email Us</h3>
                  <p className="text-blue-600 dark:text-blue-500 text-sm font-medium mt-1">Quick Response</p>
                </div>
              </div>

              <div className="flex justify-center my-8">
                <img
                  src="https://cdn-icons-png.flaticon.com/512/732/732200.png"
                  alt="Email"
                  className="w-28 h-28 opacity-90 group-hover:scale-110 transition-transform duration-300"
                />
              </div>

              <a href="mailto:hello@yourcompany.com" className="text-blue-600 hover:text-blue-700 dark:hover:text-blue-400 text-lg font-medium mt-auto block text-center">
                hello@yourcompany.com
              </a>
            </div>

            {/* Phone Card */}
            <div className="group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 hover:border-blue-300 dark:hover:border-blue-700 transition-all hover:-translate-y-1 hover:shadow-xl shadow-sm flex flex-col h-full">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-14 h-14 bg-blue-100 dark:bg-blue-950 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                  <Phone className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-semibold text-zinc-900 dark:text-white">Call Us</h3>
                  <p className="text-blue-600 dark:text-blue-500 text-sm font-medium mt-1">Mon - Fri, 9am - 6pm</p>
                </div>
              </div>

              <div className="flex justify-center my-8">
                <img
                  src="https://cdn-icons-png.flaticon.com/512/159/159832.png"
                  alt="Phone"
                  className="w-28 h-28 opacity-90 group-hover:scale-110 transition-transform duration-300"
                />
              </div>

              <a href="tel:+923001234567" className="text-blue-600 hover:text-blue-700 dark:hover:text-blue-400 text-lg font-medium mt-auto block text-center">
                +xxx-xxx-xxxx
              </a>
            </div>

            {/* Technical Support Card */}
            <div className="group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 hover:border-blue-300 dark:hover:border-blue-700 transition-all hover:-translate-y-1 hover:shadow-xl shadow-sm flex flex-col h-full overflow-hidden relative">
              <div className="absolute inset-0 bg-blue-50 dark:bg-blue-950/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-3xl"></div>
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-14 h-14 bg-blue-100 dark:bg-blue-950 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                    <LifeBuoy className="w-8 h-8 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-semibold text-zinc-900 dark:text-white">Technical Support</h3>
                    <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400 text-xs font-medium rounded-full">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                      Live Chat • Reply in 5 min
                    </div>
                  </div>
                </div>
                <p className="text-zinc-600 dark:text-zinc-400 mb-8 leading-relaxed flex-1">
                  Need help? Our expert team is ready to assist you with any technical queries, issues, or guidance.
                </p>
                <button
                  onClick={() => setShowChat(true)}
                  className="w-full py-4 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white font-semibold rounded-2xl hover:bg-black dark:hover:bg-zinc-100 active:scale-[0.97] transition-all duration-200 flex items-center justify-center gap-2"
                >
                  Start Live Chat <span className="text-xl leading-none">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed top-6 right-6 z-[100] flex items-center gap-4 bg-white dark:bg-zinc-900 border shadow-2xl rounded-2xl px-6 py-4 max-w-md transition-all duration-500 ease-out
          ${toast.type === "success" ? "border-emerald-200 dark:border-emerald-800" : "border-red-200 dark:border-red-800"}`}>
          <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center
            ${toast.type === "success" ? "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600" : "bg-red-100 dark:bg-red-900/50 text-red-600"}`}>
            {toast.type === "success" ? <CheckCircle className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
          </div>

          <div className="flex-1 pr-4">
            <p className="font-semibold text-zinc-900 dark:text-white">
              {toast.type === "success" ? "Success" : "Error"}
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-tight mt-0.5">
              {toast.message}
            </p>
          </div>

          <button
            onClick={() => setToast({ show: false, message: "", type: "success" })}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 text-xl leading-none transition"
          >
            ✕
          </button>
        </div>
      )}

      {/* Live Chat Modal */}
      {showChat && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[200] p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="bg-zinc-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center">
                  <LifeBuoy className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold">Mestra Support</p>
                  <p className="text-emerald-400 text-sm flex items-center gap-1">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Online
                  </p>
                </div>
              </div>
              <button onClick={() => setShowChat(false)} className="text-zinc-400 hover:text-white text-2xl leading-none">✕</button>
            </div>

            <div className="h-96 p-5 overflow-y-auto bg-zinc-50 dark:bg-zinc-950 space-y-4">
              {chatMessages.map((msg, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-2xl max-w-[80%] ${msg.isBot ? "bg-zinc-100 dark:bg-zinc-800" : "bg-blue-600 text-white ml-auto"}`}
                >
                  {msg.text}
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-zinc-200 dark:border-zinc-700">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type your message..."
                  className="flex-1 px-5 py-3 bg-zinc-100 dark:bg-zinc-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!chatMessage.trim()}
                  className="bg-blue-600 text-white px-6 rounded-2xl hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Send
                </button>
              </div>
              <p className="text-center text-xs text-zinc-500 mt-3">We reply instantly during business hours</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}