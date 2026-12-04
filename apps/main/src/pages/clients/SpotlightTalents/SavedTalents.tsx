import React, { useEffect, useState } from "react";
import { Search, TuneOutlined, KeyboardArrowDown, SearchOutlined } from "@mui/icons-material";
import { CircularProgress, InputAdornment, TextField, MenuItem, Select, FormControl, Pagination } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import FreelancerCard from "../../../components/FreelancerCard";
import { listSavedTalents, talentForOverlay, talentRate, type Talent } from "../../../services/talent.service";
import { useAuthStore } from "../../../store/useAuthStore";
import FreelancerInformationOverlay from "./modals/FreelancerInformationOverlay";
import RelevanceOverlay from "./modals/RelevanceOverlay";
import { useSavedTalent } from "./useSavedTalent";
import { useTaxonomy } from "../../../hooks/useTaxonomy";

const SavedTalents = () => {
	const [searchQuery, setSearchQuery] = useState("");
	const [search, setSearch] = useState("");
	const [selectedCategory, setSelectedCategory] = useState("All Categories");
	const [selectedRelevance, setSelectedRelevance] = useState<number[]>([]);
	const [selectedFreelancer, setSelectedFreelancer] = useState<Talent | null>(null);
	const [relevanceModalOpen, setRelevanceModalOpen] = useState(false);
	const [page, setPage] = useState(1);
	const userId = useAuthStore((state) => state.user?.id);
	const saved = useSavedTalent();
	const taxonomy = useTaxonomy();
	const query = useQuery({
		queryKey: ["saved-talents", userId, search, page, selectedCategory, selectedRelevance],
		queryFn: () => listSavedTalents(search, page, "", [], { category: selectedCategory === "All Categories" ? undefined : Number(selectedCategory), subcategories: selectedRelevance }),
		enabled: Boolean(userId),
		retry: false,
		staleTime: 0,
	});

	useEffect(() => {
		const timer = window.setTimeout(() => { setSearch(searchQuery.trim()); setPage(1); }, 350);
		return () => window.clearTimeout(timer);
	}, [searchQuery]);
	useEffect(() => { setSelectedFreelancer(null); }, [userId]);

	const toggleSave = (talent: Talent) => saved.mutate({ id: talent.id, saved: !talent.is_saved }, {
		onSuccess: () => {
			setPage(1);
			setSelectedFreelancer((current) => current?.id === talent.id ? { ...current, is_saved: !talent.is_saved } : current);
		},
	});
	const freelancers = query.data?.results ?? [];
	const emptyCollection = query.data?.count === 0 && !search && selectedCategory === "All Categories" && selectedRelevance.length === 0;

	return (
		<div className="min-h-screen bg-white">
			<div className="max-w-7xl mx-auto px-4 py-8">
				<div className="flex flex-wrap items-center justify-between gap-4 mb-8">
					<div>
						<h1 className="text-2xl font-bold mb-1">Saved Talents</h1>
						<p className="text-gray-600 text-sm">Keep track of talents you'd like to hire</p>
					</div>
					{!emptyCollection && <Link to="/clients" className="px-6 py-2.5 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition flex items-center gap-2"><SearchOutlined sx={{ fontSize: 18 }} />Spotlight Talent</Link>}
				</div>
				<div className="flex flex-wrap gap-3 mb-8">
					<TextField placeholder="Search by name or keyword" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} variant="outlined" size="small" inputProps={{ maxLength: 200 }}
						sx={{ width: 300, maxWidth: "100%", backgroundColor: "white", "& .MuiOutlinedInput-root fieldset": { borderColor: "#e5e7eb" } }}
						InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: "#9ca3af", fontSize: 20 }} /></InputAdornment> }} />
					<button onClick={() => setRelevanceModalOpen(true)} className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition flex items-center gap-2"><TuneOutlined sx={{ fontSize: 18 }} />Relevance</button>
					<FormControl size="small" sx={{ minWidth: 180 }}>
						<Select value={selectedCategory} disabled={taxonomy.isPending || taxonomy.isError} onChange={(e) => { setSelectedCategory(e.target.value); setSelectedRelevance([]); setPage(1); }} displayEmpty IconComponent={KeyboardArrowDown}
							sx={{ backgroundColor: "white", "& .MuiOutlinedInput-notchedOutline": { borderColor: "#e5e7eb" } }}>
							<MenuItem value="All Categories">All Categories</MenuItem>
							{taxonomy.data?.map((item) => <MenuItem key={item.id} value={String(item.id)}>{item.name}</MenuItem>)}
						</Select>
					</FormControl>
				</div>
				{taxonomy.isPending && <p role="status" className="text-sm text-gray-500">Loading categories...</p>}
				{taxonomy.isError && <p role="alert" className="text-sm text-red-600">Could not load categories. <button className="underline" onClick={() => void taxonomy.refetch()}>Retry</button></p>}
				{saved.isError && <p role="alert" className="text-red-600 mb-4">Could not update saved talent. Please try again.</p>}
				{query.isLoading && <div className="text-center py-16"><CircularProgress size={30} /><p>Loading saved talents...</p></div>}
				{query.isError && <div role="alert" className="text-center py-16"><p className="text-red-600 mb-4">Unable to load saved talents.</p><button onClick={() => void query.refetch()} className="px-5 py-2 bg-red-500 text-white rounded-lg">Try again</button></div>}
				{!query.isLoading && !query.isError && emptyCollection && <>
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
						{[{ emoji: "❓", title: "Your Next Superstar" }, { emoji: "💡", title: "Vision-ready Talent" }, { emoji: "🎯", title: "Strategic Partner" }].map((card) =>
							<div key={card.title} className="bg-gray-50 rounded-2xl p-12 flex flex-col items-center justify-center border border-gray-200">
								<div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-6"><span className="text-3xl">{card.emoji}</span></div>
								<h3 className="text-gray-700 text-base font-medium text-center">{card.title}</h3>
							</div>)}
					</div>
					<div className="text-center"><p className="text-gray-500 mb-6 text-sm">You haven't saved any available talents yet.</p><Link to="/clients" className="inline-flex px-6 py-2.5 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition items-center gap-2"><SearchOutlined sx={{ fontSize: 18 }} />Spotlight Talent</Link></div>
				</>}
				{!query.isLoading && !query.isError && !emptyCollection && <>
					{freelancers.length === 0 ? <p className="text-center text-gray-500 py-16">No saved talents match these filters.</p> :
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{freelancers.map((talent) =>
							<FreelancerCard key={talent.id} id={talent.id} name={talent.full_name} title={talent.title} profileImage={talent.profile_picture} skills={talent.skills}
								hourlyRate={talentRate(talent)} currency={talent.currency} isSaved={talent.is_saved} saving={saved.isPending} onToggleSave={() => toggleSave(talent)} onSeeMore={() => setSelectedFreelancer(talent)} />)}</div>}
					{(query.data?.count ?? 0) > 20 && <div className="flex justify-center mt-8"><Pagination count={Math.ceil((query.data?.count ?? 0) / 20)} page={page} onChange={(_, value) => setPage(value)} sx={{ "& .MuiPaginationItem-root.Mui-selected": { backgroundColor: "#6A0DAD", color: "white" } }} /></div>}
				</>}
			</div>
			{relevanceModalOpen && <RelevanceOverlay open onClose={() => setRelevanceModalOpen(false)} category={selectedCategory === "All Categories" ? undefined : Number(selectedCategory)} selectedRelevance={selectedRelevance} onApply={(selected) => { setSelectedRelevance(selected); setPage(1); }} />}
			{selectedFreelancer && <FreelancerInformationOverlay open onClose={() => setSelectedFreelancer(null)} freelancer={talentForOverlay(selectedFreelancer)} isSaved={selectedFreelancer.is_saved} saving={saved.isPending} saveError={saved.isError} onToggleSave={() => toggleSave(selectedFreelancer)} />}
		</div>
	);
};

export default SavedTalents;
