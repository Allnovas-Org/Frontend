import React from "react";
import { ArrowBack, Add } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

const PaymentMethods: React.FC = () => {
	const navigate = useNavigate();

	return (
		<div className="w-full max-w-[1200px] mx-auto p-6">
			<div className="flex items-center justify-between mb-6">
				<div className="flex items-center gap-3">
					<button
						type="button"
						onClick={() => navigate(-1)}
						className="p-2 hover:bg-gray-100 rounded-lg transition"
					>
						<ArrowBack />
					</button>
					<h1 className="text-2xl font-semibold text-gray-900">
						Payment Methods
					</h1>
				</div>
				<button
					type="button"
					disabled
					title="Payment services are not connected."
					className="inline-flex items-center gap-2 px-6 py-2 text-sm text-white rounded-lg opacity-50 cursor-not-allowed"
					style={{ backgroundColor: "#F05658" }}
				>
					<Add fontSize="small" />
					Add New Card
				</button>
			</div>
			<div className="bg-white border border-gray-200 rounded-lg p-8">
				<p className="text-sm text-gray-600">
					Payment services are not connected yet. Saved payment methods cannot be retrieved or changed from this page.
				</p>
			</div>
		</div>
	);
};

export default PaymentMethods;
