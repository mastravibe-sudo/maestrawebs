"use client";
import Link from "next/link";

export default function AboutPage() {

  return (
    <div className="bg-white text-gray-900">

      {/* HERO SECTION */}
      <section className="relative h-[70vh] flex items-center justify-center text-center">
        <img
          src="imag/about us (2).png"
          alt="about-banner"
          className="absolute w-full h-full object-cover"
        />

        {/* <div className="absolute w-full h-full bg-black/50"></div> */}

        <div className="relative z-10 text-white max-w-2xl px-4 text-center md:text-left">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-5 leading-tight">
            <span className="text-blue-400"></span>
          </h1>

          <p className="text-gray-200 text-lg md:text-xl leading-relaxed">
          </p>

          <div className="mt-6">
            <a
              href="/aboutUs"
              className="inline-flex items-center gap-2 text-blue-400 font-semibold hover:gap-3 transition-all duration-300 border-b border-transparent hover:border-blue-400"
            > <span>→</span>
            </a>
          </div>        </div>
      </section>

      {/* SECTION 1 - VISION */}
      <section className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-16 items-center">

        {/* TEXT */}
        <div className="max-w-xl">
          <h2 className="text-3xl font-bold mb-2 relative inline-block">
            Our Vision
            <span className="block w-12 h-1 bg-blue-600 mt-2"></span>
          </h2>

          <p className="text-gray-600 mb-4 leading-relaxed mt-4">
            At Mestra Web, our vision is to craft meaningful digital
            experiences that connect brands with people. We believe in
            simplicity, creativity, and innovation to deliver impactful results.
          </p>

          <p className="text-gray-600 leading-relaxed">
            Our goal is to build solutions that are not only visually appealing
            but also functionally powerful for long-term success.
          </p>
        </div>

        {/* IMAGE */}
        <div className="overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1552664730-d307ca884978"
            alt="vision"
            className="w-full h-[420px] object-cover transition duration-500 hover:scale-105"
          />
        </div>
      </section>

      {/* SECTION 2 - APPROACH */}
      <section className="bg-gray-50 max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-16 items-center">

        {/* IMAGE */}
        <div className="overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1524758631624-e2822e304c36"
            alt="approach"
            className="w-full h-[420px] object-cover transition duration-500 hover:scale-105"
          />
        </div>

        {/* TEXT */}
        <div className="max-w-xl">
          <h2 className="text-3xl font-bold mb-2 relative inline-block">
            Our Approach
            <span className="block w-12 h-1 bg-blue-600 mt-2"></span>
          </h2>

          <p className="text-gray-600 mb-4 leading-relaxed mt-4">
            We follow a user-centered approach where design meets performance.
            Every project is crafted with attention to detail, ensuring the
            best user experience.
          </p>

          <p className="text-gray-600 leading-relaxed">
            From concept to execution, we collaborate closely with clients to
            turn ideas into reality.
          </p>
        </div>
      </section>

      {/* SECTION 3 - PROCESS */}
      <section className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-16 items-center">

        {/* TEXT */}
        <div className="max-w-xl">
          <h2 className="text-3xl font-bold mb-2 relative inline-block">
            Our Process
            <span className="block w-12 h-1 bg-blue-600 mt-2"></span>
          </h2>

          <p className="text-gray-600 mb-4 leading-relaxed mt-4">
            Our workflow is structured yet flexible. We begin with research,
            move into design, and finalize with development and optimization.
          </p>

          <p className="text-gray-600 leading-relaxed">
            This ensures that every product we deliver is scalable, efficient,
            and aligned with business goals.
          </p>
        </div>

        {/* IMAGE */}
        <div className="overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1505691938895-1758d7feb511"
            alt="process"
            className="w-full h-[420px] object-cover transition duration-500 hover:scale-105"
          />
        </div>
      </section>

      {/* STATS SECTION */}
      {/* STATS SECTION */}
      <section className="bg-gradient-to-b from-blue-900 via-blue-800 to-blue-900 text-white pt-20 pb-28">
        <div className="max-w-6xl mx-auto px-6 text-center">

          {/* Heading */}
          <h2 className="text-3xl md:text-4xl font-bold mb-12">
            Our Achievements
          </h2>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">

            {[
              { number: "20+", label: "Years Experience", icon: "🎯" },
              { number: "1K+", label: "Projects Done", icon: "🚀" },
              { number: "300+", label: "Happy Clients", icon: "😊" },
              { number: "50+", label: "Awards", icon: "🏆" },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20
          hover:bg-white/20 transition duration-300 hover:-translate-y-2"
              >
                <div className="text-3xl mb-3">{item.icon}</div>

                <h3 className="text-3xl md:text-4xl font-bold mb-2">
                  {item.number}
                </h3>

                <p className="text-gray-200 text-sm">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* CTA SECTION */}
      <section className="relative -mt-16 px-6 pb-20">

        {/* Card Style Container */}
        <div className="relative max-w-5xl mx-auto rounded-3xl overflow-hidden shadow-2xl">

          {/* Background Image */}
          <img
            src="https://images.unsplash.com/photo-1504384308090-c894fdcc538d"
            alt="cta-bg"
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Overlay */}
          <div className="absolute inset-0 bg-blue-900/85"></div>

          {/* Content */}
          <div className="relative z-10 text-center text-white px-6 py-16">

            <p className="uppercase tracking-widest text-sm text-gray-300 mb-2">
              Let’s Build Something Great
            </p>

            <h2 className="text-3xl md:text-4xl font-bold mb-6 leading-snug">
              Want to work with us?
              <br /> We’re ready to bring your ideas to life.
            </h2>

            <Link href="/contact">
              <button className="bg-white text-blue-700 px-8 py-3 rounded-full font-semibold
    hover:bg-gray-200 transition duration-300 shadow-lg hover:scale-105">
                Contact Us
              </button>
            </Link>

          </div>
        </div>
      </section>
    </div>
  );
}
