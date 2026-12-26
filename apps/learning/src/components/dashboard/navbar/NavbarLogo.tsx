import { Link } from "react-router-dom";
import logo from "../../../assets/allnova-logo.png";

export function NavbarLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex-shrink-0" aria-label="Go to homepage">
      <img src={logo} alt="Allnova" className={compact ? "h-6 w-auto" : "h-8 w-auto"} />
    </Link>
  );
}
