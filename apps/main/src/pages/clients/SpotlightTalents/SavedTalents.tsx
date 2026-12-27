import { ContentSkeleton } from "../../../components/loading/Loading";
import React, { useEffect, useState } from "react";
import { Heart, Sparkles, ArrowLeft, UsersRound } from "lucide-react";
import "./talents-premium.css";
import { Search, TuneOutlined, KeyboardArrowDown } from "@mui/icons-material";
import { InputAdornment, TextField, MenuItem, Select, FormControl, Pagination } from "@mui/material";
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
		<div className="nova-talents-page min-h-screen">
			<div className="nova-talents-container">

<section className="nova-talents-hero nova-saved-talents-hero">
    <div className="nova-talents-hero-content">
        <span className="nova-talents-eyebrow">
            <Sparkles size={13} /> YOUR TALENT COLLECTION
        </span>
        <h1>Saved Talents<span>.</span></h1>
        <p>Keep your favourite professionals close and find the right people for your next project.</p>
        <div className="nova-talents-actions">
            <Link to="/clients" className="nova-talents-primary">
                <ArrowLeft size={16} /> Spotlight Talent
            </Link>
        </div>
    </div>
    <div className="nova-talents-art" aria-hidden="true">
        <div className="nova-talents-orbit" />
        <div className="nova-talents-orbit second" />
        <div className="nova-talents-main-object">
            <Heart size={76} strokeWidth={1.4} />
        </div>
        <div className="nova-talents-mini-object">
            <UsersRound size={34} />
        </div>
        <div className="nova-talents-ball" />
        <span className="nova-talents-star">✦</span>
    </div>
</section>

<div className="nova-talents-toolbar">
					<TextField placeholder="Search by name or keyword" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} variant="outlined" size="small" className="nova-talents-search" inputProps={{ maxLength: 200, "aria-label": "Search saved talents" }}

						InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: "#9ca3af", fontSize: 20 }} /></InputAdornment> }} />
					<button onClick={() => setRelevanceModalOpen(true)} className="nova-talents-relevance"><TuneOutlined sx={{ fontSize: 18 }} />Relevance</button>
					<FormControl size="small" className="nova-talents-filter">
						<Select inputProps={{ "aria-label": "Filter saved talents by category" }} value={selectedCategory} disabled={taxonomy.isPending || taxonomy.isError} onChange={(e) => { setSelectedCategory(e.target.value); setSelectedRelevance([]); setPage(1); }} displayEmpty IconComponent={KeyboardArrowDown}
							sx={{ backgroundColor: "white", "& .MuiOutlinedInput-notchedOutline": { borderColor: "#e5e7eb" } }}>
							<MenuItem value="All Categories">All Categories</MenuItem>
							{taxonomy.data?.map((item) => <MenuItem key={item.id} value={String(item.id)}>{item.name}</MenuItem>)}
						</Select>
					</FormControl>
				</div>
				{taxonomy.isPending && <ContentSkeleton variant="cards" label="Loading categories..."/>}
				{taxonomy.isError && <p role="alert" className="text-sm text-red-600">Could not load categories. <button className="underline" onClick={() => void taxonomy.refetch()}>Retry</button></p>}
				{saved.isError && <p role="alert" className="text-red-600 mb-4">Could not update saved talent. Please try again.</p>}
				{query.isLoading && (
        <div className="nova-talents-grid" role="status" aria-label="Loading saved talents">
            {[0, 1, 2].map((item) => (
                <div key={item} className="nova-talents-skeleton" />
            ))}
        </div>
    )}
				{query.isError && <div role="alert" className="text-center py-16"><p className="text-red-600 mb-4">Unable to load saved talents.</p><button onClick={() => void query.refetch()} className="px-5 py-2 bg-red-500 text-white rounded-lg">Try again</button></div>}

{!query.isLoading && !query.isError && emptyCollection && (
    <div className="nova-talents-empty">
        <div className="nova-talents-empty-icon">
            <Heart size={36} />
        </div>
        <h2>Build your dream team</h2>
        <p>You haven't saved any available talents yet.</p>
        <p>Save professionals you would love to work with and find them here whenever you need them.</p>
    </div>
)}

{!query.isLoading && !query.isError && !emptyCollection && <>
					{freelancers.length === 0 ? <div className="nova-talents-empty">
        <h2>No saved talents match these filters.</h2>
        <button
            type="button"
            className="nova-talents-reset"
            onClick={() => {
                setSearchQuery("");
                setSearch("");
                setSelectedCategory("All Categories");
                setSelectedRelevance([]);
                setPage(1);
            }}
        >
            Clear filters
        </button>
    </div> :
						<div className="nova-talents-grid">{freelancers.map((talent) =>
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
