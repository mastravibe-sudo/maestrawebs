"use client";
import React, { useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";

export default function CareersPage() {
  const supabase = createClient();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState("");

  const formRef = useRef<HTMLDivElement>(null);

  const openPositions = [
    {
      id: 1,
      title: "Senior Frontend Developer",
      department: "Engineering",
      location: "NY Bronx USA (Hybrid)",
      type: "Full-time",
      experience: "3-5 years",
      salary: "USD $8000 - $10,000",
      description:
        "We're looking for a passionate React/Next.js developer to build beautiful, high-performance web applications.",
      requirements: [
        "Expert in React, Next.js, and TypeScript",
        "Strong experience with Tailwind CSS",
        "Knowledge of modern state management",
        "Understanding of responsive design",
      ],
    },
    {
      id: 2,
      title: "UI/UX Designer",
      department: "Design",
      location: "NY Bronx USA (On-site)",
      type: "Full-time",
      experience: "2-4 years",
      salary: "USD $4,000 - $8,000",
      description:
        "Join our design team to create stunning user interfaces and delightful digital experiences.",
      requirements: [
        "Proficiency in Figma & Adobe XD",
        "Strong portfolio showcasing web & mobile designs",
        "Understanding of design systems",
        "Excellent communication skills",
      ],
    },
    {
      id: 3,
      title: "Digital Marketing Specialist",
      department: "Marketing",
      location: "NY Bronx USA (Remote)",
      type: "Full-time",
      experience: "2+ years",
      salary: "USD $3000 - $4,000",
      description:
        "Drive growth through creative campaigns, SEO, and data-driven marketing strategies.",
      requirements: [
        "Experience with Google Ads & Meta Ads",
        "Strong knowledge of SEO & Content Marketing",
        "Analytics and reporting skills",
        "Creative thinking",
      ],
    },
  ];

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleApplyNow = (jobTitle: string) => {
    setSelectedJob(jobTitle);

    // Pre-fill the message with job title
    setFormData((prev) => ({
      ...prev,
      message: `I am interested in the ${jobTitle} position.\n\nPlease find my resume attached.`,
    }));

    // Smooth scroll to the application form
    setTimeout(() => {
      formRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 150);
  };

  const handleGeneralSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    setSubmitError("");
    setIsSubmitting(true);

    let resumePath: string | null = null;

    if (file) {
      const fileExt = file.name.split(".").pop();
      const filePath = `${Date.now()}-${formData.name.replace(/\s+/g, "-")}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("resumes")
        .upload(filePath, file);

      if (uploadError) {
        setIsSubmitting(false);
        setSubmitError("Resume upload failed. Please try again.");
        return;
      }

      resumePath = filePath;
    }

    const { error: insertError } = await supabase.from("career_applications").insert({
      name: formData.name,
      email: formData.email,
      position: selectedJob,
      message: formData.message,
      resume_url: resumePath,
    });

    setIsSubmitting(false);

    if (insertError) {
      setSubmitError("Something went wrong submitting your application. Please try again.");
      return;
    }

    setSubmitted(true);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative w-full h-[65vh] md:h-[70vh] overflow-hidden">
        <img
          src="/imag/our careers(2).png"
          alt="Careers Banner"
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-purple-900/40 via-black/30 to-indigo-900/40"></div>
        <div className="relative z-10 flex items-center justify-center h-full px-6">
          <div className="max-w-5xl text-center text-white">
            {/* You can add hero text here if needed */}
          </div>
        </div>
      </section>

      {/* Why Join Us */}
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Why Maestra Vibes?</h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
            We don't just build products — we build careers.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: "🚀",
              title: "Growth Opportunities",
              desc: "Fast career progression and continuous learning environment.",
            },
            {
              icon: "🌟",
              title: "Creative Freedom",
              desc: "Work on exciting projects with complete ownership.",
            },
            {
              icon: "❤️",
              title: "Amazing Culture",
              desc: "Collaborative, supportive, and fun team environment.",
            },
          ].map((benefit, i) => (
            <div
              key={i}
              className="bg-white dark:bg-gray-900 p-10 rounded-3xl shadow-xl hover:shadow-2xl transition-all hover:-translate-y-2 text-center"
            >
              <div className="text-5xl mb-6">{benefit.icon}</div>
              <h3 className="text-2xl font-semibold mb-4">{benefit.title}</h3>
              <p className="text-gray-600 dark:text-gray-400">{benefit.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Open Positions */}
      <div className="bg-white dark:bg-gray-900 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl font-bold mb-3">Open Positions</h2>
              <p className="text-gray-600 dark:text-gray-400">Join our growing team</p>
            </div>
            <div className="text-sm text-gray-500 hidden md:block">
              {openPositions.length} openings
            </div>
          </div>

          <div className="space-y-8">
            {openPositions.map((job) => (
              <div
                key={job.id}
                className="group bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-8 md:p-10 hover:border-[#0A66C2] transition-all hover:shadow-2xl"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="px-4 py-1 text-xs font-medium bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-full">
                        {job.department}
                      </span>
                      <span className="px-4 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800 rounded-full">
                        {job.type}
                      </span>
                    </div>
                    <h3 className="text-3xl font-semibold mb-2 group-hover:text-[#0A66C2] transition-colors">
                      {job.title}
                    </h3>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600 dark:text-gray-400">
                      <div>📍 {job.location}</div>
                      <div>📅 {job.experience}</div>
                      <div>💰 {job.salary}</div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleApplyNow(job.title)}
                    className="inline-block bg-[#0A66C2] hover:bg-blue-700 text-white px-10 py-4 rounded-2xl font-semibold transition-all hover:scale-105 active:scale-95 whitespace-nowrap"
                  >
                    Apply Now
                  </button>
                </div>

                <div className="mt-8 pt-8 border-t border-gray-100 dark:border-gray-800">
                  <p className="text-gray-700 dark:text-gray-300 mb-6">
                    {job.description}
                  </p>
                  <h4 className="font-semibold mb-4 text-gray-800 dark:text-gray-200">
                    Requirements:
                  </h4>
                  <ul className="grid md:grid-cols-2 gap-3">
                    {job.requirements.map((req, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="text-[#0A66C2] mt-1">•</span>
                        <span className="text-gray-600 dark:text-gray-400">
                          {req}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Application Form */}
      <div ref={formRef} className="py-24 bg-gray-50 dark:bg-gray-950">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold mb-4">
              {selectedJob ? `Apply for ${selectedJob}` : "Don't see your role?"}
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              {selectedJob
                ? "We've pre-filled your message below. You can modify it if needed."
                : "Submit your application and we'll keep you in mind for future opportunities."}
            </p>
          </div>

          {submitted ? (
            <div className="text-center py-20 bg-green-50 dark:bg-green-950 rounded-3xl">
              <div className="text-7xl mb-6">✅</div>
              <h3 className="text-3xl font-semibold mb-4">Application Submitted!</h3>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
                Thanks for applying — our team will review your application and get back to you soon.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleGeneralSubmit}
              className="bg-white dark:bg-gray-900 p-10 md:p-14 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800"
            >
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Full Name"
                  className="w-full px-6 py-4 rounded-2xl border"
                  required
                />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Email Address"
                  className="w-full px-6 py-4 rounded-2xl border"
                  required
                />
              </div>

              <textarea
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                rows={5}
                placeholder="Your Message"
                className="w-full px-6 py-4 rounded-3xl border mb-8"
              />

              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="mb-8"
              />

              {file && (
                <p className="text-green-600 text-sm mb-6">
                  ✓ Selected: {file.name}
                </p>
              )}

              {submitError && (
                <p className="text-red-500 text-sm mb-6">{submitError}</p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#0A66C2] hover:bg-blue-700 text-white py-5 rounded-3xl font-semibold text-lg disabled:opacity-60"
              >
                {isSubmitting ? "Submitting..." : "Submit Application"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}