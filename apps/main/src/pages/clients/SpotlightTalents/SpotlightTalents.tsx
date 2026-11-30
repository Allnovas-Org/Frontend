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

const SpotlightTalents = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [freelancers, setFreelancers] = useState<Talent[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);
    const [selectedFreelancer, setSelectedFreelancer] =
        useState<Talent | null>(null);

    const pageSize = 20;

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setSearch(searchQuery.trim());
            setCurrentPage(1);
        }, 350);

        return () => window.clearTimeout(timer);
    }, [searchQuery]);

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError("");

        listTalents(search, currentPage)
            .then((data) => {
                if (!active) return;

                setFreelancers(data.results);
                setTotalCount(data.count);
            })
            .catch((failure) => {
                if (!active) return;

                setFreelancers([]);
                setTotalCount(0);
                setError(
                    (failure as { message?: string }).message ||
                    "Unable to load freelancers."
                );
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [search, currentPage, retry]);

    const getRate = (talent: Talent): number | null => {
        if (
            talent.hourly_rate == null ||
            !talent.hourly_rate.trim() ||
            !talent.currency
        ) {
            return null;
        }

        const rate = Number(talent.hourly_rate);

        return Number.isFinite(rate) && rate >= 0
            ? rate
            : null;
    };

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-7xl mx-auto px-4 py-8 mb-4">

                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <div className="text-sm text-gray-600">
                        All freelancers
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
                        <button
                            type="button"
                            disabled
                            title="Job navigation will be connected separately"
                            className="px-6 py-2.5 bg-red-500 text-white rounded-lg font-medium disabled:opacity-60"
                        >
                            Post a job
                        </button>

                        <Link
                            to="/clients/saved-talents"
                            className="px-6 py-2.5 bg-white border-2 border-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition flex items-center gap-2"
                        >
                            <Favorite sx={{ fontSize: 18 }} />
                            Saved Talents
                        </Link>
                    </div>
                </div>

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
                            onClick={() =>
                                setRetry((value) => value + 1)
                            }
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
                                        hourlyRate={getRate(talent)}
                                        currency={talent.currency}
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
                    freelancer={{
                        id: selectedFreelancer.id,
currency: selectedFreelancer.currency,
yearsOfExperience: selectedFreelancer.years_of_experience,
skills: selectedFreelancer.skills,
                        name: selectedFreelancer.full_name,
                        title: selectedFreelancer.title,
                        profileImage:
                            selectedFreelancer.profile_picture || "",
                        rating: Number.NaN,
                        jobCount: Number.NaN,
                        location:
                            selectedFreelancer.country ||
                            "Not specified",
                        responseTime: "Not available",
                        hourlyRate:
                            getRate(selectedFreelancer) ??
                            Number.NaN,
                        jobsCompleted: Number.NaN,
                        totalEarnings: Number.NaN,
                        totalHours: Number.NaN,
                        about:
                            selectedFreelancer.bio ||
                            selectedFreelancer.shbio ||
                            "No biography provided.",
                        certifications: [],
                        isAvailable: false,
                    }}
                />
            )}
        </div>
    );
};

export default SpotlightTalents;