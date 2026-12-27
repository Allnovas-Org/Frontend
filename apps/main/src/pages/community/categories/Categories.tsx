import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, Search, Palette, Code2, Clapperboard,
  Megaphone, PenLine, BriefcaseBusiness, Compass,
  Users, ChevronDown, Sparkles, Layers
} from "lucide-react";
import { useTaxonomy } from "../../../hooks/useTaxonomy";
import { useCommunityBase } from "../useCommunityBase";

const collections = [
  {
    id: "creative",
    name: "Design & Creative",
    description: "Create beautiful experiences, share your work and grow with fellow creatives.",
    keywords: /design|illustration|branding|architecture|creative|art\b/i,
    topics: ["Graphic design", "UI/UX", "Branding"],
    gradient: "linear-gradient(120deg,#42105d,#872bb0,#b54b9c)",
    Icon: Palette,
  },
  {
    id: "technology",
    name: "Technology & Development",
    description: "Connect with builders, solve problems and explore the future of technology.",
    keywords: /development|programming|tech|software|engineering|data|cyber|artificial intelligence|automation|blockchain/i,
    topics: ["Web development", "Mobile", "AI"],
    gradient: "linear-gradient(120deg,#172554,#3730a3,#6366f1)",
    Icon: Code2,
  },
  {
    id: "media",
    name: "Media & Content Creation",
    description: "Tell better stories and collaborate with talented digital creators.",
    keywords: /video|animation|photography|audio|music|media|voice|content creation/i,
    topics: ["Video", "Animation", "Photography"],
    gradient: "linear-gradient(120deg,#831843,#be185d,#f97316)",
    Icon: Clapperboard,
  },
  {
    id: "marketing",
    name: "Marketing & Growth",
    description: "Exchange strategies, discover insights and build brands that matter.",
    keywords: /marketing|advertising|sales|seo|social media|growth/i,
    topics: ["Marketing", "SEO", "Strategy"],
    gradient: "linear-gradient(120deg,#064e3b,#047857,#0d9488)",
    Icon: Megaphone,
  },
  {
    id: "writing",
    name: "Writing & Communication",
    description: "Find your voice and connect with professionals who turn ideas into words.",
    keywords: /writing|translation|language|copywriting|communication|editing/i,
    topics: ["Writing", "Translation", "Copywriting"],
    gradient: "linear-gradient(120deg,#78350f,#b45309,#d97706)",
    Icon: PenLine,
  },
  {
    id: "business",
    name: "Business & Entrepreneurship",
    description: "Meet ambitious professionals, exchange ideas and build better businesses.",
    keywords: /business|finance|account|consult|management|legal|admin|support/i,
    topics: ["Business", "Consulting", "Finance"],
    gradient: "linear-gradient(120deg,#312e81,#6d28d9,#9333ea)",
    Icon: BriefcaseBusiness,
  },
  {
    id: "other",
    name: "More Professional Communities",
    description: "Discover more specialties and connect with professionals across industries.",
    keywords: /./,
    topics: ["Specialized skills", "Professional networking"],
    gradient: "linear-gradient(120deg,#334155,#475569,#64748b)",
    Icon: Compass,
  },
];

export default function Categories() {
  const base = useCommunityBase();
  const taxonomy = useTaxonomy();
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string[]>([]);
  const query = search.trim().toLowerCase();

  const allCategories = taxonomy.data ?? [];

  const spaces = collections.map(space => ({
    ...space,
    categories: allCategories.filter(category =>
      collections.find(item =>
        item.keywords.test(category.name)
      )?.id === space.id
    ),
  })).filter(space => space.categories.length > 0)
    .map(space => ({
      ...space,
      matching: space.categories.filter(category =>
        !query ||
        `${space.name} ${space.topics.join(" ")} ${category.name} ${category.subcategories.map(item => item.name).join(" ")}`.toLowerCase().includes(query)
      ),
    }))
    .filter(space => space.matching.length > 0);

  const toggle = (id: string) => setExpanded(previous =>
    previous.includes(id)
      ? previous.filter(item => item !== id)
      : [...previous, id]
  );

  return (
    <div className="min-w-0 space-y-7 pb-8">
      <section className="relative isolate overflow-hidden rounded-[28px] bg-[#32103f] px-6 py-9 sm:px-10 sm:py-12 text-white">
        <div aria-hidden="true" className="absolute -right-12 -top-24 h-80 w-80 rounded-full bg-fuchsia-500/25 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-32 right-24 h-72 w-72 rounded-full bg-orange-400/15 blur-3xl" />
        <div aria-hidden="true" className="absolute right-10 top-12 hidden xl:block text-white/15">
          <Users size={160} strokeWidth={0.65} />
        </div>

        <div className="relative max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium">
            <Sparkles size={14} /> Your professional network
          </span>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-5xl">
            Find your people.<br />
            Build your future.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-purple-100 sm:text-base">
            Discover communities that share your passion,
            connect with professionals and grow together.
          </p>
          <Link to={`${base}/hub`} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#650b83] hover:bg-purple-50">
            <Users size={17} /> My communities <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#650b83]">
              Discover
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-gray-900">
              Explore communities
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Find a professional space that matches your interests.
            </p>
          </div>
        </div>

        <label className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-sm focus-within:border-purple-400">
          <Search size={20} className="shrink-0 text-gray-400" />
          <input
            type="search"
            aria-label="Search communities and skills"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search communities, skills or interests..."
            className="w-full min-w-0 bg-transparent text-sm text-gray-800 outline-none"
          />
        </label>
      </section>

      {taxonomy.isPending && (
        <div role="status" className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map(item =>
            <div key={item} className="h-72 animate-pulse rounded-3xl bg-gray-200" />
          )}
          <span className="sr-only">Loading communities</span>
        </div>
      )}

      {taxonomy.isError && (
        <div role="alert" className="rounded-2xl border bg-white p-6 text-sm">
          Communities could not be loaded.
          <button onClick={() => void taxonomy.refetch()} className="ml-2 font-semibold text-purple-700">
            Try again
          </button>
        </div>
      )}

      {taxonomy.isSuccess && spaces.length === 0 && (
        <div className="rounded-3xl border border-dashed bg-white p-10 text-center">
          <Compass className="mx-auto mb-4 text-purple-400" size={36} />
          <h3 className="font-semibold text-gray-900">No matching communities</h3>
          <p className="mt-2 text-sm text-gray-500">Try a different skill or interest.</p>
          <button onClick={() => setSearch("")} className="mt-4 text-sm font-semibold text-purple-700">
            Clear search
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3 md:grid-cols-2 items-start">
        {spaces.map(space => {
          const Icon = space.Icon;
          const open = expanded.includes(space.id) || Boolean(query);

          return (
            <article key={space.id} className="group overflow-hidden rounded-[24px] border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
              <div style={{ background: space.gradient }} className="relative isolate flex h-36 items-center overflow-hidden px-6">
                <div aria-hidden="true" className="absolute -right-8 -top-10 h-48 w-48 rounded-full border border-white/15 bg-white/5" />
                <div aria-hidden="true" className="absolute -bottom-16 right-6 h-48 w-48 rounded-full border border-white/10" />
                <Icon aria-hidden="true" size={112} strokeWidth={0.8} className="absolute -right-1 bottom-0 rotate-[-12deg] text-white/20 transition-transform duration-300 group-hover:scale-110" />
                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-white shadow-lg backdrop-blur-sm">
                  <Icon size={28} strokeWidth={1.6} />
                </div>
              </div>

              <div className="p-5">
                <div className="mb-3 flex items-center gap-1.5 text-xs font-medium text-gray-500">
                  <Layers size={13} />
                  {space.categories.length} {space.categories.length === 1 ? "specialty" : "specialties"}
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-gray-900">
                  {space.name}
                </h3>
                <p className="mt-2 min-h-[60px] text-sm leading-relaxed text-gray-500">
                  {space.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {space.topics.map(topic =>
                    <span key={topic} className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">{topic}</span>
                  )}
                </div>

                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => query ? setSearch("") : toggle(space.id)}
                  className="mt-5 flex w-full items-center justify-between rounded-xl bg-[#f7effb] px-4 py-3 text-sm font-semibold text-[#650b83] hover:bg-purple-100"
                >
                  {open ? "Hide specialties" : "Explore communities"}
                  <ChevronDown size={17} className={`transition-transform ${open ? "rotate-180" : ""}`} />
                </button>

                {open && (
                  <div className="mt-3 divide-y divide-gray-100">
                    {space.matching.map(category =>
                      <Link key={category.id}
                        to={`${base}/categories/${encodeURIComponent(category.slug)}`}
                        className="flex items-center justify-between gap-2 py-3 text-sm font-medium text-gray-700 hover:text-purple-700"
                      >
                        {category.name}<ArrowRight size={15} className="shrink-0" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-purple-100 bg-white p-6">
        <div>
          <h3 className="font-semibold text-gray-900">The conversation starts with you.</h3>
          <p className="mt-1 text-sm text-gray-500">Share ideas, ask questions and discover what others are working on.</p>
        </div>
        <Link to={base} className="inline-flex items-center gap-2 text-sm font-semibold text-purple-700">
          Visit community feed <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}
