import React, { useState } from "react";
import { FrontArrowIcon } from "../../assets/applicants/customIcons";
import { useTaxonomy } from "../../hooks/useTaxonomy";

interface FilterDropdownProps {
  open: boolean;
  onClose: () => void;
  onApply: (filters: {
    budget: string;
    customBudget: [number, number] | null;
    experience: string[];
    payment: string[];
    professionalCategory?: number;
    professionalSubcategory?: number;
  }) => void;
  onReset?: () => void;
  initialFilters?: {
    budget?: string;
    customBudget?: [number, number] | null;
    experience?: string[];
    payment?: string[];
    professionalCategory?: number;
    professionalSubcategory?: number;
  };
}

const EXPERIENCE_OPTIONS = [
  { label: "Entry level" },
  { label: "Intermediate" },
  { label: "Expert" },
];

const PAYMENT_OPTIONS = [{ label: "Fixed price" }, { label: "Hourly" }];

const FilterDropdown: React.FC<FilterDropdownProps> = ({
  open,
  onClose,
  onApply,
  onReset,
  initialFilters = {},
}) => {
  const [budget, setBudget] = useState<string>(initialFilters.budget || "");
  const [customBudget, setCustomBudget] = useState<[number, number]>(
    initialFilters.customBudget || [0, 0]
  );
  const [budgetError, setBudgetError] = useState("");
  const [professionalCategory, setProfessionalCategory] = useState(initialFilters.professionalCategory);
  const [professionalSubcategory, setProfessionalSubcategory] = useState(initialFilters.professionalSubcategory);
  const taxonomy = useTaxonomy();
  const [experience, setExperience] = useState<string[]>(
    initialFilters.experience || []
  );
  const [payment, setPayment] = useState<string[]>(
    initialFilters.payment || []
  );

  const handleCheckbox = (group: string, value: string) => {
    if (group === "budget") {
      setBudget(budget === value ? "" : value);
      setBudgetError("");
    } else if (group === "experience") {
      setExperience((prev) =>
        prev.includes(value)
          ? prev.filter((v) => v !== value)
          : [...prev, value]
      );
    } else if (group === "payment") {
      setPayment((prev) =>
        prev.includes(value)
          ? prev.filter((v) => v !== value)
          : [...prev, value]
      );
    }
  };

  const handleCustomBudgetChange = (idx: number, val: string) => {
    const newRange = [...customBudget];
    newRange[idx] = val === "" ? 0 : Number(val);
    setCustomBudget(newRange as [number, number]);
    setBudgetError("");
  };

  const handleApply = () => {
    if (
      budget === "Custom" &&
      customBudget[0] > 0 &&
      customBudget[1] > 0 &&
      customBudget[0] > customBudget[1]
    ) {
      setBudgetError("Minimum budget must not exceed maximum budget.");
      return;
    }
    onApply({
      budget,
      customBudget:
        budget === "Custom" && (customBudget[0] > 0 || customBudget[1] > 0)
          ? customBudget
          : null,
      experience,
      payment,
      professionalCategory,
      professionalSubcategory,
    });
    onClose();
  };

  const handleReset = () => {
    setBudget("");
    setCustomBudget([0, 0]);
    setExperience([]);
    setPayment([]);
    setProfessionalCategory(undefined);
    setProfessionalSubcategory(undefined);
    setBudgetError("");
    if (onReset) onReset();
  };

  if (!open) return null;

  return (
    <div
      className='absolute right-0 mt-2 w-80 bg-white border border-[#e7e2eb] rounded-xl shadow-lg z-30 p-7'
      style={{ minWidth: 320 }}
    >
      {/* Title and Reset */}
      <div className='flex items-center justify-between mb-2'>
        <h3 className='text-xl font-semibold'>Filters</h3>
        <button
          className='text-[#650b83] text-sm font-normal hover:underline'
          onClick={handleReset}
        >
          Reset all
        </button>
      </div>
      <div className='mb-4'>
        <label className='font-medium text-base mb-2 block' htmlFor='job-filter-category'>Category</label>
        <select id='job-filter-category' className='w-full rounded border border-input px-2 py-2 text-sm' value={professionalCategory ?? ""} disabled={taxonomy.isPending || taxonomy.isError} onChange={(event) => {
          setProfessionalCategory(event.target.value ? Number(event.target.value) : undefined);
          setProfessionalSubcategory(undefined);
        }}>
          <option value=''>All categories</option>
          {taxonomy.data?.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
        {taxonomy.isPending && <p role='status' className='text-xs'>Loading categories...</p>}
        {taxonomy.isError && <p role='alert' className='text-xs text-red-600'>Could not load categories. <button type='button' className='underline' onClick={() => void taxonomy.refetch()}>Retry</button></p>}
        {professionalCategory && <label className='block mt-2 text-sm'>Subcategory
          <select className='mt-1 w-full rounded border border-input px-2 py-2 text-sm' value={professionalSubcategory ?? ""} onChange={(event) => setProfessionalSubcategory(event.target.value ? Number(event.target.value) : undefined)}>
            <option value=''>All subcategories</option>
            {taxonomy.data?.find((category) => category.id === professionalCategory)?.subcategories.map((subcategory) => <option key={subcategory.id} value={subcategory.id}>{subcategory.name}</option>)}
          </select>
        </label>}
      </div>
      {/* Budget */}
      <div className='mb-4'>
        <div className='font-medium text-base mb-2'>Budget amount</div>
        <label className='flex items-center mb-2'>
          <input
            type='checkbox'
            checked={budget === "Custom"}
            onChange={() => handleCheckbox("budget", "Custom")}
            className='accent-[#650b83] w-4 h-4 rounded border border-[#650b83] outline-[#650b83] mr-2'
          />
          <span className='text-sm'>Set a range</span>
        </label>
        {budget === "Custom" && (
          <>
            <div className='grid grid-cols-2 gap-3'>
              <label className='text-xs text-gray-600'>
                Minimum
                <input
                  type='number'
                  min='0'
                  step='0.01'
                  value={customBudget[0] || ""}
                  onChange={(event) => handleCustomBudgetChange(0, event.target.value)}
                  className='mt-1 w-full rounded border border-input px-2 py-1 text-sm'
                />
              </label>
              <label className='text-xs text-gray-600'>
                Maximum
                <input
                  type='number'
                  min='0'
                  step='0.01'
                  value={customBudget[1] || ""}
                  onChange={(event) => handleCustomBudgetChange(1, event.target.value)}
                  className='mt-1 w-full rounded border border-input px-2 py-1 text-sm'
                />
              </label>
            </div>
            <p className='mt-1 text-xs text-gray-500'>The job currency may vary.</p>
            {budgetError && (
              <p className='mt-1 text-xs text-red-600' role='alert'>
                {budgetError}
              </p>
            )}
          </>
        )}
      </div>
      {/* Experience Level */}
      <div className='mb-4'>
        <div className='font-medium text-base mb-2'>Experience level</div>
        {EXPERIENCE_OPTIONS.map((opt) => (
          <div key={opt.label} className='flex items-center mb-2'>
            <input
              type='checkbox'
              checked={experience.includes(opt.label)}
              onChange={() => handleCheckbox("experience", opt.label)}
              id={`exp-${opt.label}`}
              className='accent-[#650b83] w-4 h-4 rounded border border-[#650b83] outline-[#650b83] mr-2'
            />
            <label htmlFor={`exp-${opt.label}`} className='text-sm'>
              {opt.label}
            </label>
          </div>
        ))}
      </div>
      {/* Payment Type */}
      <div className='mb-4'>
        <div className='font-medium text-base mb-2'>Payment type</div>
        {PAYMENT_OPTIONS.map((opt) => (
          <div key={opt.label} className='flex items-center mb-2'>
            <input
              type='checkbox'
              checked={payment.includes(opt.label)}
              onChange={() => handleCheckbox("payment", opt.label)}
              id={`pay-${opt.label}`}
              className='accent-[#650b83] w-4 h-4 rounded border border-[#650b83] outline-[#650b83] mr-2'
            />
              <label htmlFor={`pay-${opt.label}`} className='text-sm'>
                {opt.label}
              </label>
          </div>
        ))}
      </div>
      {/* Apply Selected */}
      <div className='flex justify-end mt-4'>
        <button
          className='flex items-center text-[#650b83] font-normal text-base hover:underline'
          onClick={handleApply}
        >
          Apply selected <FrontArrowIcon className='ml-2' />
        </button>
      </div>
    </div>
  );
};

export default FilterDropdown;
