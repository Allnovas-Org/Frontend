import * as React from "react";
import { createContext } from "react";

export interface SavedJobsContextType {
  error: string;
  pendingJobId: string | null;
  toggleSavedJob: (jobId: string, isSaved: boolean) => Promise<void>;
}

export const SavedJobsContext = createContext<SavedJobsContextType | undefined>(
  undefined
);
