import React from "react";
import { CreditCard as CreditCardIcon } from "@mui/icons-material";
import { Link } from "react-router-dom";

const BillingSettings: React.FC = () => (
	<div className="w-full">
		<div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
			<p className="text-sm font-semibold text-yellow-900 mb-1">
				Payment services are not connected
			</p>
			<p className="text-sm text-yellow-900">
				Payment methods, balances, transactions and invoices cannot be loaded or changed until a payment backend is available.
			</p>
		</div>

		<div className="mb-6">
			<h2 className="text-2xl font-semibold text-gray-900 mb-1">
				Billing/Payment
			</h2>
			<p className="text-sm text-gray-500">Manage payments and invoices</p>
		</div>

		<div className="mb-8">
			<h3 className="text-base font-semibold text-gray-900 mb-4">
				Billing Method
			</h3>
			<div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
				<p className="text-sm text-gray-600">
					Adding, editing or selecting a billing method is unavailable until payment services are configured.
				</p>
			</div>
		</div>

		<div className="mb-8">
			<h3 className="text-base font-semibold text-gray-900 mb-4">
				Billing History
			</h3>
			<div className="bg-white border border-gray-200 rounded-lg p-12 flex flex-col items-center justify-center">
				<div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
					<CreditCardIcon sx={{ fontSize: 32, color: "#9CA3AF" }} />
				</div>
				<p className="text-sm text-gray-500">
					Transactions and invoices are unavailable until payment services are connected.
				</p>
			</div>
		</div>

		<div>
			<h3 className="text-base font-semibold text-gray-900 mb-4">
				Subscription
			</h3>
			<div className="bg-white border border-gray-200 rounded-lg p-6">
				<p className="text-sm text-gray-500">
					Subscription status and plan changes cannot be displayed until a billing backend is available.
				</p>
			</div>
			<div className="mt-4">
				<Link
					to="/settings/billing/payment-methods"
					className="text-sm font-medium hover:underline"
					style={{ color: "#F05658" }}
				>
					View Payment Methods →
				</Link>
			</div>
		</div>
	</div>
);

export default BillingSettings;
