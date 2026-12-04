import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Loader2, LockKeyhole, LogOut, Sparkles } from "lucide-react";
import logo from "../../assets/allnova-logo-black.png";
import { betaSessionAllowsAccess, betaValidationErrorMessage, getBetaSessionStatus, leaveBetaSession, validateBetaAccess } from "../../services/betaAccess.service";
import {
	BETA_ACCESS_REQUIRED,
	BETA_FINANCIAL_RESTRICTED,
	clearBetaSession,
	getBetaSession,
	storeBetaSession,
} from "../../utils/betaSession";
import "./betaGate.css";

type GateState = "checking" | "open" | "locked" | "offline";

const BetaGate: React.FC<React.PropsWithChildren> = ({ children }) => {
	const [state, setState] = useState<GateState>("checking");
	const [enabled, setEnabled] = useState(false);
	const [code, setCode] = useState("");
	const [message, setMessage] = useState("");
	const [busy, setBusy] = useState(false);
	const [financialNotice, setFinancialNotice] = useState(false);
	const sequence = useRef(0);
	const working = useRef(false);
	const expiryTimer = useRef<number | undefined>(undefined);

	const checkSession = useCallback(async () => {
		if (working.current) return;
		const request = ++sequence.current;
		try {
			const status = await getBetaSessionStatus();
			if (request !== sequence.current) return;
			window.clearTimeout(expiryTimer.current);
			setEnabled(status.private_beta_enabled);
			if (!status.private_beta_enabled) {
				clearBetaSession();
				setState("open");
			} else if (betaSessionAllowsAccess(status, Boolean(getBetaSession()))) {
				setState("open");
				if (status.expires_at) {
					const delay = Math.min(Date.parse(status.expires_at) - Date.now(), 2147483647);
					expiryTimer.current = window.setTimeout(() => {
						setState("checking");
						void checkSession();
					}, Math.max(0, delay));
				}
			} else {
				clearBetaSession();
				setState("locked");
			}
		} catch {
			if (request === sequence.current) setState("offline");
		}
	}, []);

	useEffect(() => {
		const currentSequence = sequence;
		void checkSession();
		const onFocus = () => { void checkSession(); };
		const onRevoked = () => {
			currentSequence.current++;
			working.current = false;
			window.clearTimeout(expiryTimer.current);
			setBusy(false);
			setEnabled(true);
			setCode("");
			setMessage("Your beta session has expired or been revoked. Enter your access code to continue.");
			setState("locked");
		};
		const onFinancialRestriction = () => setFinancialNotice(true);
		window.addEventListener("focus", onFocus);
		window.addEventListener(BETA_ACCESS_REQUIRED, onRevoked);
		window.addEventListener(BETA_FINANCIAL_RESTRICTED, onFinancialRestriction);
		const interval = window.setInterval(() => {
			if (document.visibilityState === "visible") void checkSession();
		}, 60000);
		return () => {
			currentSequence.current++;
			window.clearTimeout(expiryTimer.current);
			window.clearInterval(interval);
			window.removeEventListener("focus", onFocus);
			window.removeEventListener(BETA_ACCESS_REQUIRED, onRevoked);
			window.removeEventListener(BETA_FINANCIAL_RESTRICTED, onFinancialRestriction);
		};
	}, [checkSession]);

	const unlock = async (event: React.FormEvent) => {
		event.preventDefault();
		if (!code.trim() || working.current) return;
		working.current = true;
		const request = ++sequence.current;
		setBusy(true);
		setMessage("");
		try {
			const result = await validateBetaAccess(code.trim());
			if (request !== sequence.current) return;
			storeBetaSession(result.session_token);
			setCode("");
			working.current = false;
			await checkSession();
		} catch (error) {
			if (request !== sequence.current) return;
			setMessage(betaValidationErrorMessage(error));
		} finally {
			if (request === sequence.current || !working.current) {
				working.current = false;
				setBusy(false);
			}
		}
	};

	const leave = async () => {
		if (working.current) return;
		working.current = true;
		const request = ++sequence.current;
		setState("checking");
		window.clearTimeout(expiryTimer.current);
		let failed = false;
		try {
			await leaveBetaSession();
		} catch {
			failed = true;
		} finally {
			if (request === sequence.current) {
				clearBetaSession();
				working.current = false;
				setBusy(false);
				setCode("");
				setMessage(failed
					? "Your local session was cleared, but the server could not confirm it was ended."
					: "You have left your beta session.");
				setState("locked");
			}
		}
	};

	if (state === "open") {
		return <>
			{children}
			{enabled && <button className="beta-leave" onClick={() => void leave()}><LogOut size={15} /> Leave Beta Session</button>}
			{financialNotice && <div className="beta-financial" role="alert">
				Financial features are unavailable during the private beta.
				<button onClick={() => setFinancialNotice(false)} aria-label="Dismiss financial restriction message">×</button>
			</div>}
		</>;
	}

	return <main className="beta-screen">
		<div className="beta-backdrop" aria-hidden="true"><div /><div /><div /></div>
		<section className="beta-card" role="dialog" aria-modal="true"
			aria-labelledby={state === "checking" ? undefined : "beta-title"}
			aria-label={state === "checking" ? "Checking beta access" : undefined}>
			<img className="beta-logo" src={logo} alt="Allnova" />
			{state === "checking" ? <div className="beta-status" role="status"><Loader2 className="beta-spin" /> Checking your access...</div>
				: state === "offline" ? <>
					<div className="beta-icon"><LockKeyhole size={32} /></div>
					<h1 id="beta-title">Unable to check access</h1>
					<p className="beta-description">We couldn't connect to Allnova. Check your connection and try again.</p>
					<button className="beta-submit" onClick={() => { setState("checking"); void checkSession(); }}>Retry connection <ArrowRight size={18} /></button>
				</> : <>
					<div className="beta-icon"><LockKeyhole size={32} /><Sparkles className="beta-sparkle" size={18} /></div>
					<p className="beta-eyebrow">PRIVATE BETA ACCESS</p>
					<h1 id="beta-title">Be part of what's next.</h1>
					<p className="beta-description">The future of work is taking shape. Unlock your exclusive access to Allnova and help us build something extraordinary.</p>
					<form onSubmit={unlock}>
						<label htmlFor="beta-access-code">Beta access code</label>
						<input id="beta-access-code" type="password" autoComplete="off" placeholder="Enter your access code" value={code} onChange={(event) => setCode(event.target.value)} disabled={busy} required autoFocus />
						{message && <p className="beta-error" role="alert">{message}</p>}
						<button className="beta-submit" type="submit" disabled={busy || !code.trim()}>
							{busy ? <><Loader2 className="beta-spin" size={18} /> Unlocking...</> : <>Unlock Allnova <ArrowRight size={18} /></>}
						</button>
					</form>
					<div className="beta-community"><p>Don't have a beta access code?</p><a href="https://discord.gg/FJPgVt9F3Y" target="_blank" rel="noopener noreferrer">Join our Discord community <ArrowRight size={16} /></a></div>
				</>}
		</section>
	</main>;
};

export default BetaGate;
