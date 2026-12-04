import React from "react";
import { Routes, Route } from "react-router-dom";
import WorkHistoryList from "./WorkHistoryList";
import WorkHistoryDetails from "./WorkHistoryDetails";

const WorkHistory: React.FC = () => {
	return (
		<Routes>
			{/* Details page route */}
			<Route path=":id" element={<WorkHistoryDetails />} />

			{/* List page route (default) */}
			<Route
				path="/"
				element={<WorkHistoryList />}
			/>
		</Routes>
	);
};

export default WorkHistory;
