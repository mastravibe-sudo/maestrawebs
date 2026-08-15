// path: app/projects/page.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getAllProjects } from '@/lib/services/catalog.service';
import type { Project } from '@/types/cms';

interface DisplayProject {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  description: string;
  year: string;
  tech: string[];
}

const DEFAULT_PROJECTS: DisplayProject[] = [
  { id: '1', title: "Mestra Web Platform", category: "SaaS", imageUrl: "https://picsum.photos/id/1015/800/600", description: "Full-featured SaaS dashboard with real-time analytics, team collaboration, and payment integration.", year: "2025", tech: ["React", "Next.js", "Tailwind", "Supabase"] },
  { id: '2', title: "ShopPakistan Marketplace", category: "Web", imageUrl: "https://picsum.photos/id/106/800/600", description: "Modern multi-vendor e-commerce platform with advanced search, cart, and seller dashboard.", year: "2024", tech: ["Next.js", "TypeScript", "Stripe", "PostgreSQL"] },
  { id: '3', title: "BizTrack Analytics", category: "SaaS", imageUrl: "https://picsum.photos/id/1074/800/600", description: "Powerful business intelligence tool with beautiful charts and automated reporting.", year: "2025", tech: ["React", "Recharts", "Node.js", "MongoDB"] },
  { id: '4', title: "FitLife Mobile App", category: "Mobile", imageUrl: "https://picsum.photos/id/1060/800/600", description: "Fitness tracking app with workout plans, progress tracking, and social features.", year: "2024", tech: ["React Native", "Firebase", "Redux"] },
];

export default function ProjectsPage() {
  const supabase = createClient();
  const [projects, setProjects] = useState<DisplayProject[]>(DEFAULT_PROJECTS);
  const [filter, setFilter] = useState<string>('All');
  const statsRef = useRef<HTMLDivElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);

  const stats = [
    { end: 50, suffix: '+', label: 'Projects Completed', color: 'text-[#0A66C2]' },
    { end: 25, suffix: '', label: 'Happy Clients', color: 'text-emerald-500' },
    { end: 98, suffix: '%', label: 'Client Satisfaction', color: 'text-amber-500' },
    { end: 4.9, suffix: '', label: 'Average Rating', color: 'text-violet-500' },
  ];

  const [animatedStats, setAnimatedStats] = useState(stats.map(() => 0));

  useEffect(() => {
    const load = async () => {
      try {
        const data: Project[] = await getAllProjects(supabase);
        const active = data.filter((p) => p.is_active);
        if (active.length > 0) {
          setProjects(
            active.map((p) => {
              const content = p.content as { year?: string; tech?: string[] };
              return {
                id: p.id,
                title: p.title,
                category: p.category ?? 'Web',
                imageUrl: p.cover_image_url ?? 'https://picsum.photos/800/600',
                description: p.short_description ?? '',
                year: content.year ?? '',
                tech: Array.isArray(content.tech) ? content.tech : [],
              };
            })
          );
        }
      } catch (err) {
        console.error('Failed to load projects:', err);
      }
    };
    load();
  }, [supabase]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setStatsVisible(true);
      },
      { threshold: 0.5 }
    );

    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!statsVisible) return;

    const duration = 1800;
    const steps = 60;
    const interval = duration / steps;

    stats.forEach((stat, index) => {
      let current = 0;
      const increment = stat.end / steps;

      const timer = setInterval(() => {
        current += increment;
        if (current >= stat.end) {
          current = stat.end;
          clearInterval(timer);
        }
        setAnimatedStats(prev => {
          const newStats = [...prev];
          newStats[index] = Math.floor(current * 10) / 10;
          return newStats;
        });
      }, interval);
    });
  }, [statsVisible]);

  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category)))];

  const filteredProjects = filter === 'All'
    ? projects
    : projects.filter(p => p.category === filter);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="mt-5 md:mt-12">
        <div className="w-full">
          <div className="overflow-hidden shadow-2xl">
            <img src="/imag/our projects (2).png" alt="Our Projects" className="w-full h-[420px] md:h-[500px] lg:h-[560px] object-cover" />
          </div>
        </div>
      </div>

      <div ref={statsRef} className="max-w-6xl mx-auto px-6 -mt-6 md:-mt-8 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-12 border border-white/20">
          {stats.map((stat, i) => (
            <div key={i} className="text-center group">
              <div className={`text-5xl md:text-6xl font-bold ${stat.color} mb-3 transition-all duration-300 group-hover:scale-110`}>
                {animatedStats[i]}{stat.suffix}
              </div>
              <div className="text-gray-600 dark:text-gray-400 font-medium text-lg">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12">
          <div>
            <h2 className="text-4xl font-bold mb-3">Featured Projects</h2>
            <p className="text-gray-600 dark:text-gray-400">Handpicked work that defines our expertise</p>
          </div>

          <div className="flex gap-2 mt-6 md:mt-0 flex-wrap">
            {categories.map((cat) => (
              <button key={cat} onClick={() => setFilter(cat)} className={`px-6 py-2.5 rounded-2xl font-medium transition-all ${filter === cat ? 'bg-[#0A66C2] text-white shadow-lg' : 'bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'}`}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project) => (
            <div key={project.id} className="group bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 border border-gray-100 dark:border-gray-800">
              <div className="relative h-72 overflow-hidden">
                <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
                {project.year ? (
                  <div className="absolute bottom-6 left-6">
                    <span className="px-4 py-1 bg-white/20 backdrop-blur-md rounded-full text-sm font-medium text-white">
                      {project.year}
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="p-8">
                <h3 className="text-2xl font-semibold mb-3 group-hover:text-[#0A66C2] transition-colors">
                  {project.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 line-clamp-3 mb-6">
                  {project.description}
                </p>

                {project.tech.length > 0 ? (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {project.tech.map((t, i) => (
                      <span key={i} className="text-xs px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-gray-700 dark:text-gray-300">
                        {t}
                      </span>
                    ))}
                  </div>
                ) : null}

                <a href="#" className="inline-flex items-center gap-2 text-[#0A66C2] font-semibold hover:gap-3 transition-all">
                  View Case Study
                  <span className="text-lg">→</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 py-20 border-t border-gray-100 dark:border-gray-800">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold mb-6">Have a project in mind?</h2>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-10">
            Let's create something amazing together.
          </p>

          <a href="tel:+923001234567" className="inline-flex items-center gap-4 bg-[#0A66C2] hover:bg-blue-700 text-white px-12 py-6 rounded-3xl font-semibold text-xl transition-all active:scale-95 shadow-xl mx-auto">
            📞 Start a Conversation
          </a>
        </div>
      </div>
    </div>
  );
}