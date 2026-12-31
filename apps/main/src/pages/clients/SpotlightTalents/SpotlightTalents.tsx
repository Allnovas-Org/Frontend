import { AllnovaSignatureArrow as ArrowUpRight } from "../../../../../../shared/ui/AllnovaArrows";
import { ContentSkeleton } from "../../../components/loading/Loading";
import React, { useEffect, useState } from "react";
import { Search } from "@mui/icons-material";
import { UsersRound, Sparkles, Heart, Search as SearchIcon } from "lucide-react";
import "./talents-premium.css";
import {
    InputAdornment,
    TextField,
    Pagination,
    MenuItem,
    Select,
    FormControl,
} from "@mui/material";
import FreelancerCard from "../../../components/FreelancerCard";
import FreelancerInformationOverlay from "./modals/FreelancerInformationOverlay";
import { listTalents, type Talent } from "../../../services/talent.service";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "../../../store/useAuthStore";
import { talentForOverlay, talentRate } from "../../../services/talent.service";
import { useSavedTalent } from "./useSavedTalent";
import { useTaxonomy } from "../../../hooks/useTaxonomy";

const SpotlightTalents = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [category, setCategory] = useState<number>();
    const [subcategory, setSubcategory] = useState<number>();
    const taxonomy = useTaxonomy();
    const [selectedFreelancer, setSelectedFreelancer] =
        useState<Talent | null>(null);
    const userId = useAuthStore((state) => state.user?.id);
    const talents = useQuery({
        queryKey: ["talents", userId, search, currentPage, ...(category || subcategory ? [category, subcategory] : [])],
        queryFn: () => listTalents(search, currentPage, category, subcategory),
        enabled: Boolean(userId),
        retry: false,
        staleTime: 0,
    });
    const saved = useSavedTalent();
    const freelancers = talents.data?.results ?? [];
    const totalCount = talents.data?.count ?? 0;
    const loading = talents.isLoading;
    const error = talents.isError ? "Unable to load freelancers." : "";
    const toggleSave = (talent: Talent) => saved.mutate({ id: talent.id, saved: !talent.is_saved }, {
        onSuccess: () => setSelectedFreelancer((current) =>
            current?.id === talent.id ? { ...current, is_saved: !talent.is_saved } : current),
    });
    const pageSize = 20;

    useEffect(() => { setSelectedFreelancer(null); }, [userId]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setSearch(searchQuery.trim());
            setCurrentPage(1);
        }, 350);

        return () => window.clearTimeout(timer);
    }, [searchQuery]);

    return (
        <div className="nova-talents-page min-h-screen">
            <div className="nova-talents-container">


<section className="nova-talents-hero">
    <div className="nova-talents-hero-content">
        <span className="nova-talents-eyebrow">
            <Sparkles size={13} /> ALLNOVA TALENT NETWORK
        </span>
        <h1>Hire top freelancers<span>.</span></h1>
        <p>Discover talented professionals with the skills you need to bring your next project to life.</p>
        <div className="nova-talents-actions">
            <Link to="/clients/post-a-job" className="nova-talents-primary">
                Post a job <ArrowUpRight size={16} />
            </Link>
            <Link to="/clients/saved-talents" className="nova-talents-secondary">
                <Heart size={17} /> Saved Talents
            </Link>
            <Link to="/clients/catalogue" className="nova-talents-secondary">
                Browse Services
            </Link>
        </div>
    </div>

    <div className="nova-talents-art" aria-hidden="true">
        <div className="nova-talents-orbit" />
        <div className="nova-talents-orbit second" />
        <div className="nova-talents-orbit third" />
        <div className="nova-talents-main-object">
            <UsersRound size={76} strokeWidth={1.3} />
        </div>
        <div className="nova-talents-mini-object">
            <SearchIcon size={34} />
        </div>
        <div className="nova-talents-heart-object">
            <Heart size={25} fill="currentColor" />
        </div>
        <div className="nova-talents-ball" />
        <span className="nova-talents-star">✦</span>
    </div>
</section>

<div className="nova-talents-toolbar">
    <TextField
        placeholder="Search names, titles or skills"
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        variant="outlined"
        size="small"
        className="nova-talents-search"
        inputProps={{
            maxLength: 200,
            "aria-label": "Search freelancers"
        }}
        InputProps={{
            startAdornment: (
                <InputAdornment position="start">
                    <Search sx={{ color: "#9466b4", fontSize: 21 }} />
                </InputAdornment>
            ),
        }}
    />

    <FormControl size="small" className="nova-talents-filter">
        <Select
            displayEmpty
            value={category ?? ""}
            disabled={taxonomy.isPending || taxonomy.isError}
            inputProps={{ "aria-label": "Filter talents by category" }}
            onChange={(event) => {
                setCategory(event.target.value ? Number(event.target.value) : undefined);
                setSubcategory(undefined);
                setCurrentPage(1);
            }}
        >
            <MenuItem value="">All categories</MenuItem>
            {taxonomy.data?.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                    {item.name}
                </MenuItem>
            ))}
        </Select>
    </FormControl>

    {category && (
        <FormControl size="small" className="nova-talents-filter">
            <Select
                displayEmpty
                value={subcategory ?? ""}
                disabled={taxonomy.isPending || taxonomy.isError}
                inputProps={{ "aria-label": "Filter talents by subcategory" }}
                onChange={(event) => {
                    setSubcategory(event.target.value ? Number(event.target.value) : undefined);
                    setCurrentPage(1);
                }}
            >
                <MenuItem value="">All subcategories</MenuItem>
                {taxonomy.data?.find((item) => item.id === category)?.subcategories.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                        {item.name}
                    </MenuItem>
                ))}
            </Select>
        </FormControl>
    )}

    {(searchQuery || category || subcategory) && (
        <button
            type="button"
            className="nova-talents-reset"
            onClick={() => {
                setSearchQuery("");
                setSearch("");
                setCategory(undefined);
                setSubcategory(undefined);
                setCurrentPage(1);
            }}
        >
            Clear filters
        </button>
    )}
</div>

{taxonomy.isPending && (
    <ContentSkeleton variant="cards" label="Loading categories..."/>
)}

{taxonomy.isError && (
    <p role="alert" className="text-sm text-red-600 mb-4">
        Could not load categories.{" "}
        <button type="button" className="underline" onClick={() => void taxonomy.refetch()}>
            Retry
        </button>
    </p>
)}

{saved.isError && <p role="alert" className="text-red-600 mb-4">Could not update saved talent. Please try again.</p>}

{loading && (
    <div className="nova-talents-grid" role="status" aria-label="Loading freelancers">
        {[0, 1, 2].map((item) => (
            <div key={item} className="nova-talents-skeleton" />
        ))}
    </div>
)}

{!loading && error && (
                    <div
                        role="alert"
                        className="text-center py-16"
                    >
                        <p className="text-red-600 mb-4">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={() => void talents.refetch()}
                            className="px-5 py-2 bg-red-500 text-white rounded-lg"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {!loading && !error && (
                    <>

<div className="nova-talents-results">
    <h2>Explore talent</h2>
    <span>
        {totalCount} {totalCount === 1 ? "freelancer" : "freelancers"} found
    </span>
</div>

{freelancers.length === 0 ? (
                            <div className="nova-talents-empty">
        <div className="nova-talents-empty-icon">
            <UsersRound size={34} />
        </div>
                                <h2 className="text-lg font-semibold mb-2">
                                    No freelancers found
                                </h2>

                                <p className="text-gray-500">
                                    {search || category || subcategory
                                        ? "Try searching for a different name or skill."
                                        : "Freelancers will appear here when their profiles become available."}
                                </p>
                            </div>
                        ) : (
                            <div className="nova-talents-grid">
                                {freelancers.map((talent) => (
                                    <FreelancerCard
                                        key={talent.id}
                                        id={talent.id}
                                        name={talent.full_name}
                                        title={talent.title}
                                        profileImage={
                                            talent.profile_picture
                                        }
                                        skills={talent.skills}
                                        hourlyRate={talentRate(talent)}
                                        currency={talent.currency}
                                        isSaved={talent.is_saved}
                                        saving={saved.isPending}
                                        onToggleSave={() => toggleSave(talent)}
                                        onSeeMore={() =>
                                            setSelectedFreelancer(talent)
                                        }
                                    />
                                ))}
                            </div>
                        )}

                        {totalCount > pageSize && (
                            <div className="flex justify-center">
                                <Pagination
                                    count={Math.ceil(
                                        totalCount / pageSize
                                    )}
                                    page={currentPage}
                                    onChange={(_, page) =>
                                        setCurrentPage(page)
                                    }
                                    sx={{
                                        "& .MuiPaginationItem-root.Mui-selected": {
                                            backgroundColor: "#6A0DAD",
                                            color: "white",
                                        },
                                    }}
                                />
                            </div>
                        )}
                    </>
                )}
            </div>

            {selectedFreelancer && (
                <FreelancerInformationOverlay
                    open={true}
                    onClose={() =>
                        setSelectedFreelancer(null)
                    }
                    freelancer={talentForOverlay(selectedFreelancer)}
                    isSaved={selectedFreelancer.is_saved}
                    saving={saved.isPending}
                    saveError={saved.isError}
                    onToggleSave={() => toggleSave(selectedFreelancer)}
                />
            )}
        </div>
    );
};

export default SpotlightTalents;
