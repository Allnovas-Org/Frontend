import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import ApplicantsNavbar from "../components/ApplicantsNavbar";
import { useAuthStore } from "../store/useAuthStore";

const MainLayout: React.FC = () => {
    const location = useLocation();
    const user = useAuthStore(state => state.user);
    const isOwnerProfile =
        (location.pathname === "/profile" || location.pathname === "/profile/") &&
        Boolean(user?.id);

    return (
        <>
            {isOwnerProfile ? <ApplicantsNavbar /> : <Navbar />}
            <Outlet />
        </>
    );
};

export default MainLayout;
