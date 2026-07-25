"use client";

export default function ServicesPage() {
  const services = [
    {
      title: "Website Development",
      desc: "High-performance, conversion-focused websites built with cutting-edge technology.",
      img: "imag/Website Development.png",
    },
    {
      title: "Graphic Designing",
      desc: "Stunning visuals, logos, and branding materials that capture attention instantly.",
      img: "imag/Graphic Designing.png",
    },
    {
      title: "UI/UX Designing",
      desc: "Beautiful, intuitive interfaces that deliver exceptional user experiences.",
      img: "imag/UIUX Designing.png"
    },
    {
      title: "Sketch & Illustration",
      desc: "Creative hand-drawn and digital illustrations tailored to your brand.",
      img: "imag/Sketch & Illustration.png",
    },
    {
      title: "SEO & Content Writing",
      desc: "Data-driven SEO strategies and engaging content that ranks and converts.",
      img: "imag/SEO & Content Writing.png"
    },
    {
      title: "Digital Marketing",
      desc: "Powerful campaigns across social media, search, and paid advertising.",
      img: "imag/Digital Marketing.png",
    },
    {
      title: "Business Management",
      desc: "Expert consulting to streamline operations and scale your business efficiently.",
      img: "imag/Business Management.png",
    },
    {
      title: "Market Data Analysis",
      desc: "Actionable insights from market trends and data to fuel smart decisions.",
      img: "imag/Market Data Analysis.png",
    },
  ];

  return (
    <div className="bg-slate-50 text-slate-900  overflow-hidden">
      {/* HERO SECTION - Premium Blue Gradient */}
      <section className="relative h-[75vh] flex items-center justify-center text-center overflow-hidden">
        {/* 1. Background Image - Full Clear */}
        <img
          src="/imag/our services (2).png"
          alt="Digital excellence"
          className="absolute top-[80px] left-0 right-0 h-[calc(100%-80px)] w-full object-cover"
        />
      </section>

      {/* SERVICES GRID - Highly Attractive Cards */}
      <section id="services" className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <div className="inline-block bg-blue-100 text-blue-700 text-sm font-semibold px-5 py-1.5 rounded-full mb-4">
            OUR EXPERTISE
          </div>
          <h2 className="text-5xl font-bold tracking-tighter text-blue-500">
            Services That Drive Growth
          </h2>
          <p className="mt-4 text-slate-600 max-w-lg mx-auto text-lg">
            Premium digital solutions crafted with precision and creativity.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, i) => (
            <div
              key={i}
              className="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 border border-slate-100"
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={service.img}
                  alt={service.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
                {/* <div className="absolute top-6 right-6 w-10 h-10 bg-white/90 backdrop-blur rounded-2xl flex items-center justify-center text-2xl shadow">
                  ✨
                </div> */}
              </div>

              <div className="p-8">
                <h3 className="text-2xl font-semibold text-slate-900 mb-3 tracking-tight">
                  {service.title}
                </h3>
                <p className="text-slate-600 leading-relaxed text-[15.5px]">
                  {service.desc}
                </p>

                <div className="mt-8 flex items-center justify-between">
                  {/* <span className="text-[#0A66C2] font-semibold group-hover:underline flex items-center gap-2">
                     
                    <span className="text-xl transition group-hover:translate-x-1">→</span>
                  </span> */}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PROCESS SECTION - Modern Blue Style */}
      <section className="bg-white py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="text-[#0A66C2] font-semibold tracking-widest text-sm">HOW WE WORK</div>
            <h2 className="text-5xl font-bold tracking-tighter mt-3">Our Proven Process</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {[
              {
                step: "01",
                title: "Discovery & Research",
                desc: "We dive deep into your business goals, target audience, and market landscape."
              },
              {
                step: "02",
                title: "Strategy & Planning",
                desc: "Creating a tailored roadmap with clear deliverables and success metrics."
              },
              {
                step: "03",
                title: "Execution & Optimization",
                desc: "Delivering exceptional results with continuous improvement and support."
              },
            ].map((item, i) => (
              <div key={i} className="relative text-center group">
                <div className="mx-auto w-28 h-28 rounded-3xl bg-gradient-to-br from-[#0A66C2] to-[#3B82F6] flex items-center justify-center text-white text-6xl font-light shadow-2xl mb-8 group-hover:scale-110 transition-transform">
                  {item.step}
                </div>
                <h3 className="text-2xl font-semibold mb-4 text-slate-900">{item.title}</h3>
                <p className="text-slate-600 max-w-xs mx-auto leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION - Eye-catching Blue Gradient */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="bg-gradient-to-br from-[#0A66C2] via-[#1E40AF] to-[#0F172A] text-white rounded-3xl p-16 md:p-20 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>

          <div className="relative flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="max-w-lg">
              <h2 className="text-4xl md:text-5xl font-bold tracking-tighter leading-tight">
                Ready to Grow Your Business?
              </h2>
              <p className="mt-6 text-blue-100 text-lg">
                Book a free consultation today and let's create something extraordinary together.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="tel:+923001234567"
                className="bg-white text-[#0A66C2] px-12 py-6 rounded-2xl font-bold text-xl hover:bg-blue-50 transition flex items-center gap-3 shadow-xl"
              >
                Call Now: +xxx-xxx-xxxx
              </a>
              <button className="border-2 border-white/80 px-12 py-6 rounded-2xl font-bold text-xl hover:bg-white/10 transition">
                Get Free Consultation
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}