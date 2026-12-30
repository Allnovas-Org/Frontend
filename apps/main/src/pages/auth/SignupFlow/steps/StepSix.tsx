import AllnovaPremiumSelect from "../../../../../../../shared/ui/PremiumSelect";
import React, { useState, useCallback } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useSignupStore } from "../../../../store/useSignupStore";
import {
	addProfile,
	getCurrentUser,
	toAuthUser,
} from "../../../../services/auth.service";
import { useAuthStore } from "../../../../store/useAuthStore";
import { countries } from "../../../../utils/countries";
import { getApiErrorMessage } from "../../../../utils/apiError";
import { getSignupSession, getGoogleProfile } from "../../../../utils/signupSession";

interface StepSixProps {
	onNext: () => void;
	onBack: () => void;
}

const StepSix: React.FC<StepSixProps> = ({ onNext, onBack }) => {
	const [firstName, setFirstName] = useState(getGoogleProfile()?.firstName || "");
	const [lastName, setLastName] = useState(getGoogleProfile()?.lastName || "");
	const [gender, setGender] = useState<
		"male" | "female" | "other" | "non-binary" | "prefer-not-to-say" | ""
	>("");
	const [birthDay, setBirthDay] = useState("");
        const [birthMonth, setBirthMonth] = useState("");
        const [birthYear, setBirthYear] = useState("");

        const today = new Date();
        const currentYear = today.getFullYear();

        const daysInMonth = birthMonth
            ? new Date(Number(birthYear || 2000), Number(birthMonth), 0).getDate()
            : 31;

        const candidateDate = birthYear && birthMonth && birthDay
            ? `${birthYear}-${birthMonth.padStart(2, "0")}-${birthDay.padStart(2, "0")}`
            : "";

        const todayDate = `${currentYear}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

        const dateOfBirth = candidateDate &&
            Number(birthDay) <= daysInMonth &&
            candidateDate <= todayDate
            ? candidateDate : "";

        const months = [
            "January", "February", "March", "April",
            "May", "June", "July", "August",
            "September", "October", "November", "December"
        ];
	const [country, setCountry] = useState("");
	const [phoneCode, setPhoneCode] = useState("");
	const [phoneNumber, setPhoneNumber] = useState("");

	const { isLoading, setLoading, error, setError, clearError } =
		useSignupStore();
	const setAuth = useAuthStore((state) => state.setAuth);

	// When country changes, auto-select the phone code
	const handleCountryChange = (selectedCountry: string) => {
		setCountry(selectedCountry);
		const found = countries.find((c) => c.name === selectedCountry);
		if (found) {
			setPhoneCode(found.code);
		}
	};

	const handleContinue = useCallback(async () => {
		if (
			!firstName ||
			!lastName ||
			!gender ||
			!dateOfBirth ||
			!country ||
			!phoneCode ||
			!phoneNumber
		)
			return;

			const isGoogleSignup = Boolean(getGoogleProfile());
                        const signupSession = getSignupSession();
			if (!signupSession) {
				setError(isGoogleSignup
        ? "Your session expired. Please continue with Google again."
        : "Your verification session expired. Please verify your email again.");
				useSignupStore.getState().setCurrentStep(isGoogleSignup ? 2 : 4);
				return;
			}

		clearError();
		setLoading(true);

		try {
			await addProfile(
				{
					first_name: firstName,
					last_name: lastName,
					gender,
					date_of_birth: dateOfBirth,
					country,
					code: phoneCode,
					phone_number: phoneNumber,
					profile_picture: null,
				},
				signupSession.token,
			);

			const user = await getCurrentUser(signupSession.token);
			setAuth(toAuthUser(user), signupSession.token, signupSession.expiresAt);

			onNext();
		} catch (err) {
			setError(getApiErrorMessage(err, "Failed to save profile. Please try again."));
		} finally {
			setLoading(false);
		}
	}, [
		firstName,
		lastName,
		gender,
		dateOfBirth,
		country,
		phoneCode,
		phoneNumber,
		onNext,
		clearError,
		setLoading,
		setError,
		setAuth,
	]);

	const isValid =
		firstName.length > 0 &&
		lastName.length > 0 &&
		gender.length > 0 &&
		dateOfBirth.length > 0 &&
		country.length > 0 &&
		phoneCode.length > 0 &&
		phoneNumber.length > 0;

	return (
		<div className="nova-personal-info">
			<button
				onClick={onBack}
				className="flex items-center gap-2 text-gray-700 mb-6 hover:text-gray-900 transition w-fit"
				aria-label="Go back"
			>
				<ArrowLeft size={20} />
				<span>Back</span>
			</button>

			<h1 className="text-3xl font-bold mb-2">Tell us about yourself</h1>
			<p className="text-gray-600 mb-6">Let's complete your personal information.</p>

			{error && (
				<div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
					{error}
				</div>
			)}

			<div className="nova-personal-fields">
				{/* Name Fields */}
				<div className="grid grid-cols-2 gap-4">
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-1">
							First Name
						</label>
						<input
							type="text"
							value={firstName}
							onChange={(e) => setFirstName(e.target.value)}
							placeholder="Enter your name"
							className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A0DAD] focus:border-transparent"
							disabled={isLoading}
						/>
					</div>
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-1">
							Last Name
						</label>
						<input
							type="text"
							value={lastName}
							onChange={(e) => setLastName(e.target.value)}
							placeholder="Enter your last name"
							className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A0DAD] focus:border-transparent"
							disabled={isLoading}
						/>
					</div>
				</div>

				{/* Gender */}
				<div>
					<label className="block text-sm font-medium text-gray-700 mb-1">
						Gender
					</label>
					<AllnovaPremiumSelect
						value={gender}
						onChange={(e) =>
							setGender(
								e.target.value as
									| "male"
									| "female"
									| "other"
									| "non-binary"
									| "prefer-not-to-say",
							)
						}
						className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A0DAD] focus:border-transparent appearance-none bg-white cursor-pointer"
						style={{
							backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23999' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
							backgroundRepeat: "no-repeat",
							backgroundPosition: "right 1rem center",
							backgroundSize: "12px",
						}}
						disabled={isLoading}
					>
						<option value="" disabled>
							Select your gender
						</option>
						<option value="male">Male</option>
						<option value="female">Female</option>
						<option value="other">Other</option>
						<option value="non-binary">Non-binary</option>
						<option value="prefer-not-to-say">Prefer not to say</option>
					</AllnovaPremiumSelect>
				</div>

				{/* Date of Birth */}
				<div>
					<label className="block text-sm font-medium text-gray-700 mb-1">
						Date of Birth
					</label>
					<div className="nova-birth-date">
            <AllnovaPremiumSelect
                aria-label="Birth day"
                value={birthDay}
                onChange={(e) => setBirthDay(e.target.value)}
                disabled={isLoading}
            >
                <option value="" disabled>Day</option>
                {Array.from({ length: daysInMonth }, (_, i) => (
                    <option key={i + 1} value={i + 1}>{i + 1}</option>
                ))}
            </AllnovaPremiumSelect>

            <AllnovaPremiumSelect
                aria-label="Birth month"
                value={birthMonth}
                onChange={(e) => {
                    setBirthMonth(e.target.value);
                    setBirthDay("");
                }}
                disabled={isLoading}
            >
                <option value="" disabled>Month</option>
                {months.map((month, i) => (
                    <option key={month} value={i + 1}>{month}</option>
                ))}
            </AllnovaPremiumSelect>

            <AllnovaPremiumSelect
                aria-label="Birth year"
                value={birthYear}
                onChange={(e) => {
                    setBirthYear(e.target.value);
                    setBirthDay("");
                }}
                disabled={isLoading}
            >
                <option value="" disabled>Year</option>
                {Array.from({ length: 121 }, (_, i) => (
                    <option key={currentYear - i} value={currentYear - i}>
                        {currentYear - i}
                    </option>
                ))}
            </AllnovaPremiumSelect>
        </div>
        {candidateDate && !dateOfBirth && (
            <p className="text-xs text-red-600 mt-1">
                Please select a valid date of birth.
            </p>
        )}
				</div>

				{/* Country */}
				<div>
					<label className="block text-sm font-medium text-gray-700 mb-1">
						Country
					</label>
					<AllnovaPremiumSelect
						value={country}
						onChange={(e) => handleCountryChange(e.target.value)}
						className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A0DAD] focus:border-transparent appearance-none bg-white cursor-pointer"
						style={{
							backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23999' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
							backgroundRepeat: "no-repeat",
							backgroundPosition: "right 1rem center",
							backgroundSize: "12px",
						}}
						disabled={isLoading}
					>
						<option value="" disabled>
							Select your country
						</option>
						{countries.map((c) => (
							<option key={c.name} value={c.name}>
								{c.name}
							</option>
						))}
					</AllnovaPremiumSelect>
				</div>

				{/* Phone Number with Code */}
				<div>
					<label className="block text-sm font-medium text-gray-700 mb-1">
						Phone Number
					</label>
					<div className="flex gap-2">
						<AllnovaPremiumSelect
							value={phoneCode}
							onChange={(e) => setPhoneCode(e.target.value)}
							className="w-28 px-2 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A0DAD] focus:border-transparent appearance-none bg-white cursor-pointer text-sm"
							style={{
								backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23999' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
								backgroundRepeat: "no-repeat",
								backgroundPosition: "right 0.5rem center",
								backgroundSize: "10px",
							}}
							disabled={isLoading}
						>
							<option value="" disabled>
								Code
							</option>
							{countries.map((c) => (
								<option key={`${c.name}-${c.code}`} value={c.code}>
									{c.code} ({c.name.substring(0, 3)})
								</option>
							))}
						</AllnovaPremiumSelect>
						<input
							type="tel"
							value={phoneNumber}
							onChange={(e) => setPhoneNumber(e.target.value)}
							placeholder="Enter your phone number"
							className="flex-1 min-w-0 px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A0DAD] focus:border-transparent"
							disabled={isLoading}
						/>
					</div>
				</div>
			</div>

			<button
				onClick={handleContinue}
				disabled={!isValid || isLoading}
				className={`w-full py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
					isValid && !isLoading
						? "bg-[#6A0DAD] text-white hover:bg-[#5a0b92] cursor-pointer"
						: "bg-gray-200 text-gray-400 cursor-not-allowed"
				}`}
			>
				{isLoading && <Loader2 size={18} className="animate-spin" />}
				{isLoading ? "Saving profile..." : "Continue"}
			</button>
		</div>
	);
};

export default StepSix;
