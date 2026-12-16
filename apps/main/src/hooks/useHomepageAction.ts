import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useUIStore } from "../store/useUIStore";

export function useHomepageAction() {
    const navigate = useNavigate();

    return (action: "start" | "community") => {
        const user = useAuthStore.getState().user;
        const ui = useUIStore.getState();

        if (!user) {
            if (action === "community") {
                ui.openSigninModal();
            } else {
                ui.openSignupModal();
            }
            return;
        }

        const base = user.userType === "Client"
            ? "/clients"
            : user.userType === "Freelancer"
                ? "/applicants"
                : null;

        if (base) {
            navigate(action === "community"
                ? `${base}/community`
                : base);
        }
    };
}
