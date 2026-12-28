import React, { useCallback, useEffect, useState } from "react";
import { Select, MenuItem } from "@mui/material";
import {
	getFreelancerRate,
	saveFreelancerRate,
} from "../../../../../services/freelancer-onboarding.service";
import { getApiErrorMessage } from "../../../../../utils/apiError";
import type { FreelancerOnboardingStepProps } from "./types";

const PaymentStep = ({ registerSave, onError }: FreelancerOnboardingStepProps) => {
	const [hourlyRate, setHourlyRate] = useState("");
	const [currency, setCurrency] = useState("USD");
	const [hoursPerWeek, setHoursPerWeek] = useState("");
	const [responseTime, setResponseTime] = useState("");
	const [isLoaded, setIsLoaded] = useState(false);

	useEffect(() => {
		let active = true;
		getFreelancerRate()
			.then((saved) => {
				if (!active) return;
				setHourlyRate(saved.rate ?? "");
				setCurrency(saved.currency ?? "USD");
				setHoursPerWeek(saved.availability);
				setResponseTime(saved.response_time);
				setIsLoaded(true);
			})
			.catch((error) => {
				if (active) onError(getApiErrorMessage(error, "Could not load your saved rate."));
			});
		return () => {
			active = false;
		};
	}, [onError]);

	const save = useCallback(async () => {
		if (!isLoaded) throw new Error("Your saved rate is still loading.");
		if (!hourlyRate || !Number.isFinite(Number(hourlyRate)) || Number(hourlyRate) < 0) {
			throw new Error("Enter a valid non-negative hourly rate.");
		}
		await saveFreelancerRate(
			hourlyRate,
			currency,
			hoursPerWeek,
			responseTime,
		);
	}, [currency, hourlyRate, hoursPerWeek, isLoaded, responseTime]);

	useEffect(() => {
		registerSave(5, save);
	}, [registerSave, save]);

	const availabilityOptions = [
		"Less than 10 hours/week",
		"10-20 hours/week",
		"20-30 hours/week",
		"30+ hours/week",
		"Full-time (40+ hours/week)",
	];

	const responseTimeOptions = [
		"Within 1 hour",
		"Within 2-4 hours",
		"Within 24 hours",
		"Within 48 hours",
	];

	const currencies = [
		{ code: "USD", label: "USD - US Dollar" },
		{ code: "EUR", label: "EUR - Euro" },
		{ code: "GBP", label: "GBP - British Pound" },
		{ code: "NGN", label: "NGN - Nigerian Naira" },
		{ code: "CAD", label: "CAD - Canadian Dollar" },
	];

	return (
		<div>
			<h2 data-onboarding-intro="true" className="text-2xl font-bold mb-2">Professional rates</h2>
			<p data-onboarding-intro="true" className="text-gray-600 mb-8">
				Choose how much you charge and when you are available.
			</p>
			<div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
				Payout account setup is not available yet. This step saves your public
				hourly rate and preferences only; it does not verify a bank or payment
				account.
			</div>

			{/* Your Hourly Rate */}
			<div className="mb-8">
				<h3 className="font-semibold text-lg mb-4">Your Hourly Rate</h3>

				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
					{/* Hourly Rate */}
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">
							Hourly Rate
						</label>
						<div className="relative">
							<span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
								{currency}
							</span>
							<input
								type="number"
                                                                min="0"
                                                                step="0.01"
								value={hourlyRate}
								onChange={(e) => setHourlyRate(e.target.value)}
								placeholder="0.00"
								className="w-full pl-16 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD]"
							/>
						</div>
						<p className="text-xs text-gray-500 mt-1">
							Your rate per hour of work
						</p>
					</div>

					{/* Currency */}
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">
							Currency
						</label>
						<div className="relative">
							<Select displayEmpty fullWidth sx={{ borderRadius: "12px", minHeight: 54, "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#6A0DAD" } }}
								value={currency}
								onChange={(e) => setCurrency(e.target.value)}
								className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD] appearance-none bg-white"
							>
								{currencies.map((curr) => (
									<MenuItem key={curr.code} value={curr.code}>
										{curr.label}
									</MenuItem>
								))}
							</Select>

						</div>
					</div>
				</div>


                        </div>

                        {/* Availability */}
			<div>
				<h3 className="font-semibold text-lg mb-4">Availability</h3>

				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
					{/* Hours per week */}
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">
							Hours per week
						</label>
						<div className="relative">
							<Select displayEmpty fullWidth sx={{ borderRadius: "12px", minHeight: 54, "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#6A0DAD" } }}
								value={hoursPerWeek}
								onChange={(e) => setHoursPerWeek(e.target.value)}
								className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD] appearance-none bg-white"
							>
								<MenuItem value="">Select availability</MenuItem>
								{availabilityOptions.map((option) => (
									<MenuItem key={option} value={option}>
										{option}
									</MenuItem>
								))}
							</Select>

						</div>
					</div>

					{/* Response Time */}
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">
							Response Time
						</label>
						<div className="relative">
							<Select displayEmpty fullWidth sx={{ borderRadius: "12px", minHeight: 54, "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#6A0DAD" } }}
								value={responseTime}
								onChange={(e) => setResponseTime(e.target.value)}
								className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD] appearance-none bg-white"
							>
								<MenuItem value="">Select response time</MenuItem>
								{responseTimeOptions.map((option) => (
									<MenuItem key={option} value={option}>
										{option}
									</MenuItem>
								))}
							</Select>

						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default PaymentStep;
