import React from "react";
import { useQuery } from "@tanstack/react-query";
import { BookmarkBorder, Groups, PeopleOutline, TrendingUp } from "@mui/icons-material";
import { Link } from "react-router-dom";
import { getCommunityGroups, getCommunityMember, getCommunityPosts } from "../../services/community.service";
import { useAuthStore } from "../../store/useAuthStore";
import CommunityFeed from "./CommunityFeed";
import { GroupsList } from "./Groups";
import { useCommunityBase } from "./useCommunityBase";

const Dashboard = () => {
  const userId = useAuthStore((state) => state.user?.id);
  const base = useCommunityBase();
  const joined = useQuery({ queryKey: ["community", userId, "joined-count"], queryFn: () => getCommunityGroups(1, "", "", true), enabled: Boolean(userId), retry: false });
  const saved = useQuery({ queryKey: ["community", userId, "saved-count"], queryFn: () => getCommunityPosts(1, "", "", true), enabled: Boolean(userId), retry: false });
  const posts = useQuery({ queryKey: ["community", userId, "mine-count"], queryFn: () => getCommunityPosts(1, "", "", false, undefined, true), enabled: Boolean(userId), retry: false });
  const member = useQuery({ queryKey: ["community", userId, "member", userId], queryFn: () => {
    if (!userId) throw new Error("Sign in to view your Community profile.");
    return getCommunityMember(userId);
  }, enabled: Boolean(userId), retry: false });
  const cards = [
    { label: "Communities Joined", value: joined.data?.count, icon: <Groups sx={{ fontSize: 28 }} />, color: "#8b5cf6", link: `${base}/hub` },
    { label: "Saved post", value: saved.data?.count, icon: <BookmarkBorder sx={{ fontSize: 28 }} />, color: "#ec4899", link: `${base}/saved-posts` },
    { label: "My posts", value: posts.data?.count, icon: <TrendingUp sx={{ fontSize: 28 }} />, color: "#f59e0b", link: `${base}/members/${encodeURIComponent(userId ?? "")}` },
    { label: "Followers", value: member.data?.followers, icon: <PeopleOutline sx={{ fontSize: 28 }} />, color: "#10b981", link: `${base}/followers` },
  ];
  return <div className="w-full">
    <h1 className="text-2xl font-bold mb-2">Community Dashboard</h1><p className="text-gray-600 text-sm mb-6">Your Community activity in one place</p>
    {(joined.isError || saved.isError || posts.isError || member.isError) && <p role="alert" className="text-red-600 mb-4">Could not load all Community statistics.</p>}
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">{cards.map((card) => <Link key={card.label} to={card.link} className="bg-white rounded-lg p-5 border border-gray-200"><div style={{ color: card.color }}>{card.icon}</div><p className="text-2xl font-bold mt-2">{card.value ?? "—"}</p><p className="text-sm text-gray-600">{card.label}</p></Link>)}</div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6"><div className="lg:col-span-2 space-y-6"><section><h2 className="font-semibold text-lg mb-4">Your Discussions</h2>{userId && <CommunityFeed search="" category="" composing={false} onClose={() => undefined} authorId={userId} />}</section><section><h2 className="font-semibold text-lg mb-4">Your Communities</h2><GroupsList joined /></section></div>
      <aside className="space-y-6"><div className="bg-white rounded-lg p-5 border border-gray-200"><h3 className="font-semibold mb-4">Upcoming Events</h3><p className="text-sm text-gray-500">Events are not currently available.</p></div><div className="bg-white rounded-lg p-5 border border-gray-200"><h3 className="font-semibold mb-4">Explore Communities</h3><Link to={`${base}/hub`} className="text-sm text-purple-600">Browse communities</Link></div></aside>
    </div>
  </div>;
};

export default Dashboard;
