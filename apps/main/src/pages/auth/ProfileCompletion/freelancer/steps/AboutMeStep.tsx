import React, { useCallback, useEffect, useState } from "react";
import {
	getFreelancerProfileInfo,
	saveFreelancerProfileInfo,
} from "../../../../../services/freelancer-onboarding.service";
import { getApiErrorMessage } from "../../../../../utils/apiError";
import type { FreelancerOnboardingStepProps } from "./types";


const AboutMeStep = ({ registerSave, onError }: FreelancerOnboardingStepProps) => {
	const [title, setTitle] = useState("");
	const [shortBio, setShortBio] = useState("");
	const [bio, setBio] = useState("");
	const [isLoaded, setIsLoaded] = useState(false);

	useEffect(() => {
		let active = true;
		getFreelancerProfileInfo()
			.then((profile) => {
				if (!active) return;
				setTitle(profile.title ?? "");
				setShortBio(profile.shbio ?? "");
				setBio(profile.bio ?? "");
                                setIsLoaded(true);
			})
			.catch((error) => {
				if (active) onError(getApiErrorMessage(error, "Could not load your profile summary."));
			})
			.finally(() => {
				if (active) setIsLoaded(true);
			});
		return () => {
			active = false;
		};
	}, [onError]);

	const save = useCallback(async () => {
		if (!isLoaded) throw new Error("Your saved profile summary is still loading.");
		if (!title.trim()) throw new Error("Enter your professional title.");
		if (title.trim().length > 100) throw new Error("Your professional title must be 100 characters or fewer.");
		if (!shortBio.trim()) throw new Error("Enter a short bio.");
		if (shortBio.trim().length > 300) throw new Error("Your professional summary must be 300 characters or fewer.");
		if (!bio.trim()) throw new Error("Enter your About Me description.");
		if (bio.length > 3000) throw new Error("Your About Me description must be 3000 characters or fewer.");

		await saveFreelancerProfileInfo({
			title: title.trim(),
			shbio: shortBio.trim(),
			bio: bio.trim(),
		});
	}, [bio, isLoaded, shortBio, title]);

	useEffect(() => {
		registerSave(7, save);
	}, [registerSave, save]);

	const characters = shortBio.length;

	return (
		<section>
			<h2 data-onboarding-intro="true" className="text-2xl font-bold mb-2">Profile Summary</h2>
			<p data-onboarding-intro="true" className="text-gray-600 mb-8">
				Introduce your experience, strengths, and the work you do best.
			</p>

			<div className="space-y-6">
				<div>
					<label htmlFor="freelancer-title" className="block font-medium mb-3">
						Professional headline
					</label>
					<input
						id="freelancer-title"
						type="text"
						value={title}
						onChange={(event) => setTitle(event.target.value)}
						maxLength={100}
						placeholder="e.g. Senior Product Designer"
						className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD]"
					/>
					<p className="text-xs text-gray-500 mt-2">
						Describe your professional role in 100 characters or fewer.
						<span className="float-right">{title.length}/100</span>
					</p>
				</div>

				<div>
					<label htmlFor="freelancer-short-bio" className="block font-medium mb-3">
						Professional summary
					</label>
					<textarea
						id="freelancer-short-bio"
						value={shortBio}
                                                maxLength={300}
						onChange={(event) => setShortBio(event.target.value)}
						rows={3}
						placeholder="A concise introduction to your experience and expertise"
						className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD] resize-y"
					/>
					<p className="text-xs text-gray-500 mt-2">
						Summarize your expertise in up to 300 characters.
						<span className="float-right">{characters}/300 characters</span>
					</p>
				</div>

				<div>
					<label htmlFor="freelancer-about-me" className="block font-medium mb-3">
						About Me
					</label>
					<textarea
						id="freelancer-about-me"
						value={bio}
						onChange={(event) => setBio(event.target.value)}
						rows={8}
						maxLength={3000}
						placeholder="Tell clients about your experience, approach, and the value you bring to their projects."
						className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A0DAD] resize-y"
					/>
					<p className="text-xs text-gray-500 mt-2 flex justify-between">
						<span>Share the details that help clients understand how you work.</span>
						<span>{bio.length}/3000 characters · {3000 - bio.length} remaining</span>
					</p>
				</div>
			</div>
		</section>
	);
};

export default AboutMeStep;
