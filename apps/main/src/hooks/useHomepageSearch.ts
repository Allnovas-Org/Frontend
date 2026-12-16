import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useUIStore } from "../store/useUIStore";

export function useHomepageSearch() {
    const navigate = useNavigate();

    return (value = "") => {
        const keyword = value.trim();
        const user = useAuthStore.getState().user;

        if (!user) {
            useUIStore.getState().openSearchSignin(keyword);
            return;
        }

        const query = keyword
            ? `?search=${encodeURIComponent(keyword)}`
            : "";

        navigate(`/find-jobs${query}`);
    };
}
