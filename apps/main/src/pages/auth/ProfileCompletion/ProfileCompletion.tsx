import React from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../../store/useAuthStore";
import ClientProfileCompletion from "./client/ClientProfileCompletion";
import FreelancerProfileCompletion from "./freelancer/FreelancerProfileCompletion";

const ProfileCompletion: React.FC = () => {
	const authenticatedUserType = useAuthStore((state) => state.user?.userType);

	if (!authenticatedUserType) {
		return <Navigate to="/" replace />;
	}

	if (authenticatedUserType === "Freelancer") {
		return <FreelancerProfileCompletion />;
	}

	return <ClientProfileCompletion />;
};

export default ProfileCompletion;