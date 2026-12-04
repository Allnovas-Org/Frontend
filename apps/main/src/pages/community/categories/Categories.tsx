import React, { useState } from "react";
import CategoryIcon from "../CategoryIcon";
import { ArrowUpRight, ArrowRight, Users, MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Search, KeyboardArrowDown } from "@mui/icons-material";
import {
	InputAdornment,
	TextField,
	MenuItem,
	Select,
	FormControl,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useTaxonomy } from "../../../hooks/useTaxonomy";
import { getCommunityCategoryStats } from "../../../services/community.service";
import { useAuthStore } from "../../../store/useAuthStore";

const Categories = () => {
	const navigate = useNavigate();
	const [searchQuery, setSearchQuery] = useState("");
	const [sortBy, setSortBy] = useState("Most Active");
	const userId = useAuthStore((state) => state.user?.id);
	const userType = useAuthStore((state) => state.user?.userType);
	const taxonomy = useTaxonomy();
	const stats = useQuery({ queryKey: ["community", userId, "category-stats"], queryFn: getCommunityCategoryStats, enabled: Boolean(userId), retry: false });
	const filteredCategories = (taxonomy.data ?? []).map((category) => {
		const count = stats.data?.find((item) => item.category_id === category.id);
		return { ...category,
			description: category.subcategories.map((item) => item.name).join(", "),
			members: count?.members ?? 0, posts: count?.discussions ?? 0 };
	}).filter((category) => `${category.name} ${category.description}`.toLowerCase().includes(searchQuery.toLowerCase()))
		.sort((a, b) => sortBy === "Most Popular" ? b.members - a.members : sortBy === "Newest" ? b.created_at.localeCompare(a.created_at) : b.posts - a.posts);

	const handleCategoryClick = (slug: string) => {
		navigate(`/${userType === "Client" ? "clients" : "applicants"}/community/categories/${slug}`);
	};

	return (
		<div className="w-full min-w-0">
			{/* Header */}
			<div className="mb-8">
				<h1 className="text-2xl font-semibold mb-2">Explore categories</h1>
				<p className="text-gray-600 text-sm">
					Find your professional community. Connect, collaborate and grow.
				</p>
			</div>

			{/* Search and Filter */}
			<div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
				<TextField
					placeholder="Find a skill or category..."
					value={searchQuery}
					onChange={(e) => setSearchQuery(e.target.value)}
					variant="outlined"
					size="small"
					fullWidth
					sx={{

						backgroundColor: "white", borderRadius: 3,
						"& .MuiOutlinedInput-root": {
							"& fieldset": {
								borderColor: "#e5e7eb",
							},
							"&:hover fieldset": {
								borderColor: "#d1d5db",
							},
							"&.Mui-focused fieldset": {
								borderColor: "#650b83",
							},
						},
					}}
					InputProps={{
						startAdornment: (
							<InputAdornment position="start">
								<Search sx={{ color: "#9ca3af", fontSize: 20 }} />
							</InputAdornment>
						),
					}}
				/>
				<FormControl size="small" sx={{ minWidth: 180 }}>
					<Select
						value={sortBy}
						onChange={(e) => setSortBy(e.target.value)}
						displayEmpty
						sx={{
							backgroundColor: "white", borderRadius: 3,
							"& .MuiOutlinedInput-notchedOutline": {
								borderColor: "#e5e7eb",
							},
							"&:hover .MuiOutlinedInput-notchedOutline": {
								borderColor: "#d1d5db",
							},
							"&.Mui-focused .MuiOutlinedInput-notchedOutline": {
								borderColor: "#650b83",
							},
						}}
						IconComponent={KeyboardArrowDown}
					>
						<MenuItem value="Most Active">Most Active</MenuItem>
						<MenuItem value="Newest">Newest</MenuItem>
						<MenuItem value="Most Popular">Most Popular</MenuItem>
					</Select>
				</FormControl>
			</div>

			{/* Categories Grid */}
			{(taxonomy.isPending || stats.isPending) && <p role="status">Loading categories...</p>}
			{(taxonomy.isError || stats.isError) && <p role="alert" className="text-red-600">Could not load categories. <button className="underline" onClick={() => { void taxonomy.refetch(); void stats.refetch(); }}>Retry</button></p>}
			{!taxonomy.isPending && !stats.isPending && !taxonomy.isError && !stats.isError && filteredCategories.length === 0 && <p>No categories match your search.</p>}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
				{filteredCategories.map((category) => (
                    <button type="button" key={category.id} onClick={() => handleCategoryClick(category.slug)} className="group flex min-w-0 flex-col text-left bg-white rounded-2xl p-5 border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all focus-visible:outline-2 focus-visible:outline-purple-700">
                        <div className="flex items-center justify-between mb-4"><CategoryIcon name={category.name} /><ArrowUpRight size={18} className="text-gray-400 group-hover:text-purple-700" /></div>
                        <h3 className="font-medium text-gray-900 text-base mb-2">{category.name}</h3>
                        <p title={category.description} className="text-sm text-gray-600 mb-4 line-clamp-2">{category.description}</p>
                        <div className="mt-auto pt-4 border-t border-gray-100 flex flex-wrap gap-2 items-center justify-between text-xs text-gray-500">
                            <span className="inline-flex items-center gap-1.5"><Users size={14} />{stats.isSuccess ? `${category.members} ${category.members === 1 ? "member" : "members"}` : "Members unavailable"}</span>
                            <span className="inline-flex items-center gap-1.5"><MessageSquare size={14} />{stats.isSuccess ? `${category.posts} ${category.posts === 1 ? "post" : "posts"}` : "Posts unavailable"}</span>
                        </div>
                        <span className="mt-4 flex items-center justify-between rounded-xl bg-purple-50 px-3 py-2.5 text-sm font-medium text-[#650b83] group-hover:bg-purple-100">Explore community<ArrowRight size={16} /></span>
                    </button>
				))}
			</div>
		</div>
	);
};

export default Categories;
