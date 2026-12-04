import React, { useState } from "react";
import {
	Search,
	MessageSquare,
	Bell,
	Settings,
} from "lucide-react";
import { Avatar, IconButton, InputBase } from "@mui/material";
import { MonetizationOn } from "@mui/icons-material";
import CategoryIcon from "./CategoryIcon";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuthStore } from "../../store/useAuthStore";
import CommunityFeed from "./CommunityFeed";
import { useTaxonomy } from "../../hooks/useTaxonomy";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Guide {
	title: string;
	subtitle: string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const TABS = [
	"All",
	"Skills",
	"Discussion",
	"Showcases",
	"Guide",
	"Tech Summit",
];

const GUIDES: Guide[] = [];

// ─── Sub-components ───────────────────────────────────────────────────────────

function TopBar({ search, setSearch }: { search: string; setSearch: (value: string) => void }) {
	const navigate = useNavigate();
	const user = useAuthStore((state) => state.user);
	const base = user?.userType === "Client" ? "/clients" : "/applicants";
	return (
		<div className="flex items-center justify-between px-5 py-3 bg-white border-b border-gray-100">
			<div className="flex items-center gap-3 flex-1 min-w-0">
				<Avatar
					sx={{ width: 36, height: 36, flexShrink: 0 }}
				>{user?.firstName?.[0]}</Avatar>
				<div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-full px-3 py-1.5 flex-1 max-w-lg">
					<Search size={14} className="text-gray-400 shrink-0" />
					<InputBase
						placeholder="Search discussions, skills and topics..."
						value={search}
						onChange={(event) => setSearch(event.target.value)}
						sx={{ fontSize: 14, color: "#374151", flex: 1 }}
					/>
				</div>
			</div>
			<div className="flex items-center gap-1 ml-3 shrink-0">
				<IconButton size="small" aria-label="Messages" onClick={() => navigate(`${base}/messages`)}>
					<MessageSquare size={18} className="text-gray-600" />
				</IconButton>
				<IconButton size="small" aria-label="Notifications" onClick={() => navigate(`${base}/notifications`)}>
					<Bell size={18} className="text-gray-600" />
				</IconButton>
				<IconButton size="small" aria-label="Settings" onClick={() => navigate(user?.userType === "Client" ? "/clients/settings" : "/settings")}>
					<Settings size={18} className="text-gray-600" />
				</IconButton>
			</div>
		</div>
	);
}

function NavTabs({
	active,
	setActive,
}: {
	active: string;
	setActive: (t: string) => void;
}) {
	return (
		<div className="flex gap-1 px-5 py-2.5 bg-white overflow-x-auto border-b border-gray-100">
			{TABS.map((tab) => (
				<button
					key={tab}
					onClick={() => setActive(tab)}
					className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
						active === tab
							? "bg-[#650b83] text-white shadow-sm"
							: "text-gray-500 hover:text-gray-800 hover:bg-gray-100"
					}`}
				>
					{tab}
				</button>
			))}
		</div>
	);
}

function WelcomeBanner({ onCreate }: { onCreate: () => void }) {
	return (
		<div className="border border-purple-100 rounded-2xl p-5 sm:p-6 bg-gradient-to-r from-purple-100 via-purple-50 to-white">
			<h2 className="text-2xl font-semibold text-gray-900 mb-2">
				Connect. Learn. Grow together.
			</h2>
			<p className="text-sm text-gray-500 mb-4">
				Share knowledge, discover opportunities and connect with fellow professionals.
			</p>
			<button onClick={onCreate} className="px-5 py-3 bg-[#650b83] rounded-xl text-sm text-white font-semibold hover:bg-purple-700 transition-colors">
				Ask the Community
			</button>
		</div>
	);
}

function SkillCommunities({ onSelect }: { onSelect: (value: string) => void }) {
	const taxonomy = useTaxonomy();
	return (
		<div className="min-w-0">
			<h3 className="text-base font-semibold text-gray-900 mb-3">
				Explore Skill Communities
			</h3>
			<div className="grid grid-cols-1 gap-2">
				{taxonomy.data?.map((skill) => (
					<button type="button" onClick={() => onSelect(skill.slug)}
						key={skill.id}
						className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded-xl border border-gray-200 bg-white p-2.5 text-left cursor-pointer group hover:border-purple-300 hover:shadow-md transition-all"
					>
						<div className="row-span-2"><CategoryIcon name={skill.name} compact /></div>
						<span className="text-sm font-semibold text-gray-900 leading-snug self-end">
							{skill.name}
						</span>
						<span className="text-xs text-gray-500 self-start">
							Explore discussions
						</span>
					</button>
				))}
			</div>
			{taxonomy.isPending && <p role="status" className="text-sm text-gray-500">Loading categories...</p>}
			{taxonomy.isError && <p role="alert" className="text-sm text-red-600">Could not load categories. <button onClick={() => void taxonomy.refetch()} className="underline">Retry</button></p>}
		</div>
	);
}

function TopDiscussions({ search, category, composing, onClose, postId, initialSaved }: { search: string; category: string; composing: boolean; onClose: () => void; postId?: string; initialSaved: boolean }) {
	return (
		<div className="min-w-0">
			<div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5">
				<h3 className="text-base font-semibold text-gray-900 mb-4">
					{postId ? "Discussion" : "Community Discussions"}
				</h3>
				<CommunityFeed search={search} category={category} composing={composing} onClose={onClose} postId={postId} initialSaved={initialSaved} />
			</div>
		</div>
	);
}

function FreelancerSpotlight() {
	return (
		<div className="min-w-0">
			<h3 className="text-base font-semibold text-gray-900 mb-3">
				Freelancer Spotlight
			</h3>

			<div className="bg-white border border-gray-100 rounded-2xl p-5 mb-4 shadow-sm">
				<p className="text-sm text-gray-500">No featured freelancer is available.</p>
			</div>
		</div>
	);
}

function GuidesForFreelancer() {
	return (
		<div className="min-w-0">
			<h3 className="text-base font-semibold text-gray-900 mb-3">
				Guides For Freelancer
			</h3>
			{/* 1-col → 2-col → 3-col as the container grows */}
			<div className="grid grid-cols-1 gap-3">
				{GUIDES.length === 0 && <p className="text-sm text-gray-500">Curated guides are not available yet. Community guide posts appear in the Guide tab.</p>}
				{GUIDES.map((guide, i) => (
					<div
						key={i}
						className="bg-white border border-gray-100 rounded-2xl p-4 flex flex-col gap-2.5 hover:shadow-md transition-shadow cursor-pointer"
					>
						<div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center">
							<MonetizationOn sx={{ fontSize: 20, color: "#3B82F6" }} />
						</div>
						<p className="text-sm font-semibold text-gray-900 leading-tight">
							{guide.title}
						</p>
						<p className="text-xs text-gray-400 leading-relaxed">
							{guide.subtitle}
						</p>
					</div>
				))}
			</div>
		</div>
	);
}

// ─── Main Component ───────────────────────────────────────────────────────────
/**
 * CommunityPage
 *
 * Fluid subcomponent — fills whatever space the parent gives it.
 * Pair it with a sidebar in a flex/grid layout, e.g.:
 *
 *   <div className="flex h-screen overflow-hidden">
 *     <Sidebar className="w-64 shrink-0" />
 *     <CommunityPage />   ← fills remaining width, scrolls independently
 *   </div>
 */
export default function CommunityPage({ initialSaved = false }: { initialSaved?: boolean }) {
	const location = useLocation();
	const navigate = useNavigate();
	const initial = location.state as { communityTab?: string; communitySearch?: string } | null;
	const [activeTab, setActiveTab] = useState(() => TABS.includes(initial?.communityTab ?? "") ? initial?.communityTab ?? "All" : "All");
	const [search, setSearch] = useState(() => typeof initial?.communitySearch === "string" ? initial.communitySearch : "");
	const [composing, setComposing] = useState(false);
	const user = useAuthStore((state) => state.user);
	const { postId } = useParams<{ postId?: string }>();
	const communityPath = `/${user?.userType === "Client" ? "clients" : "applicants"}/community`;
	const selectFeed = (tab: string, value: string) => {
		setActiveTab(tab);
		setSearch(value);
		if (postId) navigate(communityPath, { state: { communityTab: tab, communitySearch: value } });
	};

	const navigation = [
		["Community", communityPath, "M3 10l9-7 9 7v10H3z M9 20v-7h6v7"],
		["Dashboard", `${communityPath}/dashboard`, "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z"],
		["Categories", `${communityPath}/categories`, "M3 6h18 M3 12h18 M3 18h18"],
		["Community Hub", `${communityPath}/hub`, "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-4"],
		["Saved posts", `${communityPath}/saved-posts`, "M6 3h12v18l-6-4-6 4z"],
		["Followers", `${communityPath}/followers`, "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M19 8v6 M16 11h6"],
		...(user ? [["My community profile", `${communityPath}/members/${encodeURIComponent(user.id)}`, "M20 21v-2a7 7 0 0 0-14 0v2 M13 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8"]] : []),
	];
	return (
		<div className="w-full min-h-screen mt-16 bg-[#f7f7fa]">
			<div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-[210px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_290px] gap-5 items-start">
				<nav aria-label="Community navigation" className="rounded-2xl border border-gray-200 bg-white p-3 lg:sticky lg:top-24">
					<p className="px-3 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">Community workspace</p>
					<div className="flex gap-1 overflow-x-auto lg:flex-col">
						{navigation.map(([label, href, icon], index) => <Link key={href} to={href} aria-current={index === 0 ? "page" : undefined} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm whitespace-nowrap ${index === 0 ? "bg-purple-50 text-[#650b83] font-medium" : "text-gray-600 hover:bg-gray-50"}`}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon}/></svg>{label}</Link>)}
					</div>
				</nav>
				<div className="min-w-0 space-y-4">
					<WelcomeBanner onCreate={() => setComposing(true)} />
					<div className="rounded-2xl border border-gray-200 bg-white overflow-hidden"><TopBar search={search} setSearch={(value) => selectFeed(activeTab, value)} /><NavTabs active={activeTab} setActive={(tab) => selectFeed(tab, search)} /></div>
					<TopDiscussions search={search} category={activeTab === "All" ? "" : activeTab} composing={composing} onClose={() => setComposing(false)} postId={postId} initialSaved={initialSaved} />
				</div>
				<aside className="min-w-0 space-y-4 lg:col-start-2 xl:col-start-auto">
					<section className="rounded-2xl border border-gray-200 bg-white p-4"><SkillCommunities onSelect={(slug) => navigate(`${communityPath}/categories/${encodeURIComponent(slug)}`)} /></section>
					<section className="rounded-2xl border border-purple-100 bg-purple-50 p-4"><h3 className="font-medium text-gray-900 mb-2">Find your community</h3><p className="text-sm text-gray-600 mb-4">Discover groups that match your interests.</p><Link to={communityPath + "/hub"} className="block rounded-lg bg-white border border-purple-200 px-4 py-2 text-center text-sm font-medium text-[#650b83]">Explore groups</Link></section>
					<FreelancerSpotlight /><GuidesForFreelancer />
				</aside>
			</div>
		</div>
	);
}
