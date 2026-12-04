import React, { useCallback, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { removeSavedJob, saveJob } from "../services/jobs.service";
import { getApiErrorMessage } from "../utils/apiError";
import { SavedJobsContext } from "./SavedJobsContext";

export const SavedJobsProvider: React.FC<{ children: React.ReactNode }> = ({
	children,
}) => {
	const queryClient = useQueryClient();
	const [error, setError] = useState("");
	const [pendingJobId, setPendingJobId] = useState<string | null>(null);
	const busy = useRef(false);

	const toggleSavedJob = useCallback(async (jobId: string, isSaved: boolean) => {
		if (busy.current) return;
		busy.current = true;
		setPendingJobId(jobId);
		setError("");
		try {
			if (isSaved) {
				await removeSavedJob(jobId);
			} else {
				await saveJob(jobId);
			}
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: ["jobs"] }),
				queryClient.invalidateQueries({ queryKey: ["saved-jobs"] }),
			]);
		} catch (failure) {
			setError(getApiErrorMessage(failure, "Could not update your saved jobs."));
		} finally {
			busy.current = false;
			setPendingJobId(null);
		}
	}, [queryClient]);

	return (
		<SavedJobsContext.Provider value={{ error, pendingJobId, toggleSavedJob }}>
			{children}
		</SavedJobsContext.Provider>
	);
};
