"use client"

import Image from "next/image";
 
const sections = [
  {
    title: "About Us",
    text: "We build modern, scalable and high-performance web applications for businesses worldwide.",
    img: "https://images.unsplash.com/photo-1522071820081-009f0129c71c",
  },
  {
    title: "Services",
    text: "We provide full-stack development, UI/UX design, and cloud-based solutions.",
    img: "https://images.unsplash.com/photo-1555066931-4365d14bab8c",
  },
  {
    title: "Projects",
    text: "Explore our innovative projects built with modern technologies like React, Next.js and Node.js.",
    img: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d",
  },
  {
    title: "Our Team",
    text: "A passionate team of developers, designers and creators working together to build amazing products.",
    img: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f",
  },
  {
    title: "Careers",
    text: "Join our growing team and build your future with exciting opportunities in tech.",
    img: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d",
  },
];
 
export default function PageSections() {
  return (
    <div className="space-y-20 py-20 bg-white dark:bg-gray-900">
 
      {sections.map((item, index) => (
        <section
          key={item.title}
          className={`max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center gap-10 ${
            index % 2 === 0 ? "" : "md:flex-row-reverse"
          }`}
        >
 
          {/* Image */}
          <div className="w-full md:w-1/2">
            <Image
              src={item.img}
              alt={item.title}
              width={600}
              height={400}
              className="rounded-2xl shadow-xl object-cover w-full h-[300px]"
            />
          </div>
 
          {/* Text */}
          <div className="w-full md:w-1/2">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              {item.title}
            </h2>
 
            <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed">
              {item.text}
            </p>
 
            <button className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              Learn More
            </button>
          </div>
 
        </section>
      ))}
 
    </div>
  );
}