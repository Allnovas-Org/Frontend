import React, { useEffect, useState } from "react";
import { Search, Favorite } from "@mui/icons-material";
import {
    InputAdornment,
    TextField,
    Pagination,
    CircularProgress,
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
        <div className="min-h-screen bg-white">
            <div className="max-w-7xl mx-auto px-4 py-8 mb-4">

                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <div className="text-sm text-gray-600">
                        All freelancers
                    </div>

                    <div className="flex flex-wrap gap-3 mb-6">
                        <select aria-label="Filter talents by category" disabled={taxonomy.isPending || taxonomy.isError} value={category ?? ""} onChange={(event) => { setCategory(event.target.value ? Number(event.target.value) : undefined); setSubcategory(undefined); setCurrentPage(1); }} className="border border-gray-200 rounded-lg px-4 py-2 text-sm"><option value="">All categories</option>{taxonomy.data?.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
                        {category && <select aria-label="Filter talents by subcategory" value={subcategory ?? ""} onChange={(event) => { setSubcategory(event.target.value ? Number(event.target.value) : undefined); setCurrentPage(1); }} className="border border-gray-200 rounded-lg px-4 py-2 text-sm"><option value="">All subcategories</option>{taxonomy.data?.find((item) => item.id === category)?.subcategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>}
                        {taxonomy.isPending && <span role="status" className="text-sm text-gray-500">Loading categories...</span>}
                        {taxonomy.isError && <span role="alert" className="text-sm text-red-600">Could not load categories. <button className="underline" onClick={() => void taxonomy.refetch()}>Retry</button></span>}
                    </div>

                    <TextField
                        placeholder="Search names, titles or skills"
                        value={searchQuery}
                        onChange={(e) =>
                            setSearchQuery(e.target.value)
                        }
                        variant="outlined"
                        size="small"
                        sx={{
                            width: 320,
                            maxWidth: "100%",
                            backgroundColor: "white",
                        }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search
                                        sx={{
                                            color: "#9ca3af",
                                            fontSize: 20,
                                        }}
                                    />
                                </InputAdornment>
                            ),
                        }}
                    />
                </div>

                <div className="mb-8">
                    <h1 className="text-2xl font-semibold mb-2">
                        Hire top freelancers
                    </h1>

                    <p className="text-gray-600 mb-6">
                        Check out freelancers with the skills you
                        need for your next job.
                    </p>

                    <div className="flex flex-wrap gap-3">
                        <Link
                            to="/clients/post-a-job"
                            className="px-6 py-2.5 bg-red-500 text-white rounded-lg font-medium"
                        >
                            Post a job
                        </Link>

                        <Link
                            to="/clients/saved-talents"
                            className="px-6 py-2.5 bg-white border-2 border-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition flex items-center gap-2"
                        >
                            <Favorite sx={{ fontSize: 18 }} />
                            Saved Talents
                        </Link>
                        <Link
                            to="/clients/catalogue"
                            className="px-6 py-2.5 bg-white border-2 border-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition flex items-center gap-2"
                        >
                            Browse Services
                        </Link>
                    </div>
                </div>

                {saved.isError && <p role="alert" className="text-red-600 mb-4">Could not update saved talent. Please try again.</p>}
                {loading && (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <CircularProgress size={30} />
                        <p className="text-sm text-gray-500">
                            Loading freelancers...
                        </p>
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
                        <p className="text-sm text-gray-500 mb-4">
                            {totalCount}{" "}
                            {totalCount === 1
                                ? "freelancer"
                                : "freelancers"}{" "}
                            found
                        </p>

                        {freelancers.length === 0 ? (
                            <div className="text-center py-20">
                                <h2 className="text-lg font-semibold mb-2">
                                    No freelancers found
                                </h2>

                                <p className="text-gray-500">
                                    {search
                                        ? "Try searching for a different name or skill."
                                        : "Freelancers will appear here when their profiles become available."}
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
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