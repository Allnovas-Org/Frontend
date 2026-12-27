import { ContentSkeleton } from "../../../../components/loading/Loading";
import React, { useState } from "react";
import { Dialog, Checkbox, FormControlLabel } from "@mui/material";
import { TuneOutlined } from "@mui/icons-material";
import { useTaxonomy } from "../../../../hooks/useTaxonomy";

interface RelevanceOverlayProps {
	open: boolean;
	onClose: () => void;
	selectedRelevance: number[];
	onApply: (selected: number[]) => void;
	category?: number;
}

const RelevanceOverlay: React.FC<RelevanceOverlayProps> = ({
	open,
	onClose,
	selectedRelevance,
	onApply,
	category,
}) => {
	const [tempSelected, setTempSelected] = useState<number[]>(selectedRelevance);
	const taxonomy = useTaxonomy();
	const relevanceOptions = taxonomy.data?.filter((item) => !category || item.id === category).flatMap((item) => item.subcategories.map((child) => ({ id: child.id, label: `${child.name} — ${item.name}` }))) ?? [];

	const handleToggle = (option: number) => {
		setTempSelected((prev) =>
			prev.includes(option)
				? prev.filter((item) => item !== option)
				: [...prev, option],
		);
	};

	const handleApply = () => {
		onApply(tempSelected);
		onClose();
	};

	const handleClear = () => {
		setTempSelected([]);
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: {
					borderRadius: 2,
					minWidth: 320,
					maxWidth: 400,
				},
			}}
		>
			<div className="p-4">
				<div className="flex items-center justify-between mb-4">
					<h3 className="font-semibold text-lg">Filter by Relevance</h3>
					<button
						onClick={handleClear}
						className="text-sm text-gray-500 hover:text-gray-700"
					>
						Clear all
					</button>
				</div>

				<div className="space-y-2 max-h-96 overflow-y-auto">
					{taxonomy.isPending && <ContentSkeleton variant="cards" label="Loading specializations..."/>}
					{taxonomy.isError && <p role="alert" className="text-red-600">Could not load specializations. <button className="underline" onClick={() => void taxonomy.refetch()}>Retry</button></p>}
					{relevanceOptions.map((option) => (
						<FormControlLabel
							key={option.id}
							control={
								<Checkbox
									checked={tempSelected.includes(option.id)}
									onChange={() => handleToggle(option.id)}
									sx={{
										color: "#d1d5db",
										"&.Mui-checked": {
											color: "#6A0DAD",
										},
									}}
								/>
							}
							label={option.label}
							sx={{
								margin: 0,
								padding: "8px 12px",
								borderRadius: "8px",
								"&:hover": {
									backgroundColor: "#f9fafb",
								},
							}}
						/>
					))}
				</div>

				<div className="flex gap-3 mt-6">
					<button
						onClick={onClose}
						className="flex-1 px-4 py-2 border-2 border-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition"
					>
						Cancel
					</button>
					<button
						onClick={handleApply}
						className="flex-1 px-4 py-2 bg-[#6A0DAD] text-white rounded-lg font-medium hover:bg-[#5a0b92] transition"
					>
						Apply ({tempSelected.length})
					</button>
				</div>
			</div>
		</Dialog>
	);
};

export default RelevanceOverlay;
