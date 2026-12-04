import React, { useCallback, useRef, useState } from "react";
import EditModal from "../modals/EditsModal";
import EducationStep from "../../auth/ProfileCompletion/freelancer/steps/EducationStep";
import LanguageStep from "../../auth/ProfileCompletion/freelancer/steps/LanguageStep";
import PaymentStep from "../../auth/ProfileCompletion/freelancer/steps/PaymentStep";
import { getApiErrorMessage } from "../../../utils/apiError";

type Section = "education" | "languages" | "rate";

interface BasicInfoModalProps {
	onClose: () => void;
	onChanged: (saved: boolean) => void;
}

const BasicInfoModal = ({ onClose, onChanged }: BasicInfoModalProps) => {
	const [section, setSection] = useState<Section | null>(null);
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const saveRef = useRef<(() => Promise<void>) | null>(null);
	const busy = useRef(false);
	const registerSave = useCallback((_step: number, save: () => Promise<void>) => {
		saveRef.current = save;
	}, []);
	const handleError = useCallback((message: string) => setError(message), []);
	const close = () => {
		if (busy.current) return;
		onChanged(false);
		onClose();
	};
	const save = async () => {
		if (busy.current || !saveRef.current) return;
		busy.current = true;
		setSaving(true);
		setError("");
		try {
			await saveRef.current();
			onChanged(true);
			onClose();
		} catch (failure) {
			setError(getApiErrorMessage(failure, "Could not save your information."));
		} finally {
			busy.current = false;
			setSaving(false);
		}
	};
	const stepProps = { registerSave, onError: handleError };
	return (
		<EditModal isOpen onClose={close} title="Edit Basic Info" onSave={section ? () => void save() : undefined} saveDisabled={saving}>
			{error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}
			{!section && <div className="flex flex-col gap-3">
				{(["languages", "education", "rate"] as const).map((item) => (
					<button key={item} type="button" className="rounded-lg border border-gray-200 px-4 py-3 text-left hover:bg-gray-50" onClick={() => setSection(item)}>
						{item === "rate" ? "Hourly rate and availability" : item === "education" ? "Education" : "Languages"}
					</button>
				))}
			</div>}
			<fieldset disabled={saving}>
				{section === "education" && <EducationStep {...stepProps} />}
				{section === "languages" && <LanguageStep {...stepProps} />}
				{section === "rate" && <PaymentStep {...stepProps} />}
			</fieldset>
		</EditModal>
	);
};

export default BasicInfoModal;
