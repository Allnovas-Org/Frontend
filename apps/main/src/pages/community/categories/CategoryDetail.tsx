import { ContentSkeleton } from "../../../components/loading/Loading";
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TextField } from "@mui/material";
import { Link, useParams } from "react-router-dom";
import { useTaxonomy } from "../../../hooks/useTaxonomy";
import { getCommunityCategoryStats } from "../../../services/community.service";
import { useAuthStore } from "../../../store/useAuthStore";
import { ArrowLeft, Users, MessageCircle, Layers } from "lucide-react";
import CategoryIcon from "../CategoryIcon";
import { useCommunityBase } from "../useCommunityBase";
import CommunityFeed from "../CommunityFeed";
import { GroupsList } from "../Groups";

const CategoryDetail = () => {
  const { slug = "" } = useParams();
  const [search, setSearch] = useState("");
  const base = useCommunityBase();
  const userId = useAuthStore((state) => state.user?.id);
  const taxonomy = useTaxonomy();
  const stats = useQuery({ queryKey: ["community", userId, "category-stats"], queryFn: getCommunityCategoryStats, enabled: Boolean(userId), retry: false });
  const category = taxonomy.data?.find((item) => item.slug === slug);
  const counts = stats.data?.find((item) => item.category_id === category?.id);

  if (taxonomy.isPending || stats.isPending) return <ContentSkeleton variant="cards" label="Loading category..."/>;
  if (taxonomy.isError || stats.isError) return <p role="alert" className="text-red-600">Could not load this category. <button className="underline" onClick={() => { void taxonomy.refetch(); void stats.refetch(); }}>Retry</button></p>;
  if (!category) return <p role="alert">This category is unavailable.</p>;

  return <div className="min-w-0 space-y-5">
    <Link to={`${base}/categories`} className="inline-flex items-center gap-2 text-sm font-medium text-[#650b83]"><ArrowLeft size={16}/> Explore Communities</Link>
    <section className="rounded-2xl bg-gradient-to-br from-[#48115f] to-[#650b83] p-6 sm:p-8 text-white">
      <div className="flex items-center gap-4"><CategoryIcon name={category.name}/><div className="min-w-0"><p className="text-xs tracking-wider uppercase text-purple-200">Professional specialty</p><h1 className="text-2xl sm:text-3xl font-semibold mt-1">{category.name}</h1></div></div>
      <p className="mt-4 text-sm text-purple-100">Browse groups and discussions in {category.name}.</p>
      <div className="mt-5 flex flex-wrap gap-5 text-sm"><span className="flex items-center gap-2"><Users size={18}/>{counts?.members ? `${counts.members} members` : "Growing community"}</span><span className="flex items-center gap-2"><MessageCircle size={18}/>{counts?.discussions ? `${counts.discussions} discussions` : "Start a discussion"}</span><span className="flex items-center gap-2"><Layers size={18}/>{category.subcategories.length} specializations</span></div>
    </section>
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_280px] gap-5 items-start">
      <main className="min-w-0 space-y-5">
        <section className="an-workspace-card rounded-2xl border border-gray-200 bg-white p-4 sm:p-5"><h2 className="font-semibold text-lg mb-1">Communities</h2><p className="text-sm text-gray-500 mb-4">Find a group and connect with professionals.</p><GroupsList category={slug}/></section>
        <section className="an-workspace-card rounded-2xl border border-gray-200 bg-white p-4 sm:p-5"><h2 className="font-semibold text-lg mb-4">Discussions</h2><TextField placeholder="Search discussions" value={search} onChange={(event) => setSearch(event.target.value)} size="small" fullWidth/><div className="mt-4"><CommunityFeed search={search} category="" composing={false} onClose={() => undefined} groupCategory={slug}/></div></section>
      </main>
      <aside className="rounded-2xl border border-gray-200 bg-white p-5"><h2 className="font-semibold mb-2">About this community</h2><p className="text-sm text-gray-600 mb-5">Explore professional specializations and join groups to participate in discussions.</p><h3 className="text-sm font-semibold mb-3">Specializations</h3><div className="flex flex-wrap gap-2">{category.subcategories.map(item => <span key={item.id} className="rounded-lg bg-purple-50 px-3 py-2 text-xs text-[#650b83]">{item.name}</span>)}</div></aside>
    </div>
  </div>;
};

export default CategoryDetail;
