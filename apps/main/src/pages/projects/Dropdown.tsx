import React, { useState, useEffect, useRef } from "react";
import { Check, ChevronDown } from "lucide-react";

interface Option {
  label: string;
  value: string;
}

interface Props {
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
}

const Dropdown = ({ label, options, value, onChange }: Props) => {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <div ref={root} className='nova-project-dropdown relative w-full'>
      <button
        type="button" aria-expanded={open} onClick={() => setOpen(!open)}
        className='nova-project-dropdown-trigger'
      >
        <span>{label}</span><ChevronDown size={16} />
      </button>

      {open && (
        <div className='nova-project-dropdown-panel absolute z-20 mt-2 w-full bg-white'>
          {options.map((option) => (
            <button
              key={option.value} type="button" aria-pressed={value === option.value}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
              className='flex w-full items-center justify-between px-4 py-2 text-sm hover:bg-gray-50'
            >
              <span>{option.label}</span>
              {value === option.value && (
                <Check size={16} className='text-green-600' />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dropdown;
