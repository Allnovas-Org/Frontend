import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getFreelancerPhoto } from "../services/freelancer-onboarding.service";

export const useFreelancerPhoto = (userId?: string) => {
	const query = useQuery({
		queryKey: ["freelancer-profile-photo", userId],
		queryFn: getFreelancerPhoto,
		enabled: Boolean(userId),
		retry: false,
	});
	const [photo, setPhoto] = useState<{ userId: string; url: string } | null>(null);
	useEffect(() => {
		if (!userId || !query.data || query.isError) {
			setPhoto(null);
			return;
		}
		const url = URL.createObjectURL(query.data);
		setPhoto({ userId, url });
		return () => URL.revokeObjectURL(url);
	}, [userId, query.data, query.isError]);
	return { ...query, photo: !query.isError && photo && photo.userId === userId ? photo.url : null };
};
