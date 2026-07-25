export default function OurTeamPage() {
  const teamMembers = [
    {
      name: "Abdullah Ayub",
      role: "Founder & CEO",
      image: "imag/ceo maestravibe.png",
      bio: "Visionary leader with 8+ years of experience in digital transformation and building high-performing teams.",
      linkedin: "#",
      expertise: ["Strategy", "Business Development", "Team Leadership"]
    },
    {
      name: "Sarah Khan",
      role: "Head of Design",
      image: "imag/sara khan.jpg",
      bio: "Passionate UI/UX designer crafting delightful digital experiences. Obsessed with pixel-perfect designs.",
      linkedin: "#",
      expertise: ["UI/UX", "Branding", "Design Systems"]
    },
    {
      name: "Sam Brown",
      role: "Lead Developer",
      image: "imag/maneger of maestravibe.png",
      bio: "Full-stack engineer specializing in modern web technologies. Turning complex problems into simple solutions.",
      linkedin: "#",
      expertise: ["Next.js", "TypeScript", "Backend"]
    },
    {
      name: "Jan liu",
      role: "Marketing & Growth",
      image: "imag/jan liu.jpg",
      bio: "Digital marketing expert helping brands grow through creative campaigns and data-driven strategies.",
      linkedin: "#",
      expertise: ["Growth Hacking", "Content", "SEO"]
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Hero Section */}
      <div
        className="w-full aspect-[16/9] md:aspect-[21/9] lg:aspect-[2.5/1] bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/imag/our team (2).png')"
        }}
      >
      </div>
      {/* Team Grid */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {teamMembers.map((member, index) => (
            <div
              key={index}
              className="group bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-3"
            >
              {/* Image */}
              <div className="relative h-80 overflow-hidden">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

                {/* Social Icon */}
                <a
                  href={member.linkedin}
                  target="_blank"
                  className="absolute bottom-6 right-6 w-10 h-10 bg-white/90 hover:bg-white rounded-2xl flex items-center justify-center transition-all hover:scale-110"
                >
                  <span className="text-[#0A66C2] text-xl">in</span>
                </a>
              </div>

              {/* Content */}
              <div className="p-8">
                <h3 className="text-2xl font-semibold mb-1">{member.name}</h3>
                <p className="text-[#0A66C2] font-medium mb-4">{member.role}</p>

                <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6 line-clamp-4">
                  {member.bio}
                </p>

                {/* Expertise Tags */}
                <div className="flex flex-wrap gap-2">
                  {member.expertise.map((skill, i) => (
                    <span
                      key={i}
                      className="text-xs px-4 py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Values / Culture Section */}
      <div className="bg-white dark:bg-gray-900 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Our Values</h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
              What drives us every day
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: "Creativity", desc: "We believe in thinking differently and pushing creative boundaries." },
              { title: "Excellence", desc: "Attention to detail and commitment to delivering outstanding quality." },
              { title: "Collaboration", desc: "Great ideas come from working together as one unified team." },
            ].map((value, i) => (
              <div key={i} className="text-center p-8 rounded-3xl bg-gray-50 dark:bg-gray-800">
                <div className="w-16 h-16 mx-auto mb-6 bg-[#0A66C2]/10 rounded-2xl flex items-center justify-center">
                  <span className="text-3xl">✦</span>
                </div>
                <h3 className="text-2xl font-semibold mb-4">{value.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}