import React, { useState } from "react";
import {
  Select,
  MenuItem,
  Box,
} from "@mui/material";
import { Check, ChevronDown } from "lucide-react";

interface Option {
  value: string;
  label: string;
  description?: string;
  level?: number;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  disabled?: boolean;
  label?: string;
}

function LevelBars({ level }: { level: number }) {
  return (
    <Box sx={{ display: "flex", alignItems: "flex-end", gap: "3px" }}>
      {[1, 2, 3, 4].map((n) => (
        <Box
          key={n}
          sx={{
            width: 5,
            height: 5 + n * 4,
            borderRadius: "3px",
            backgroundColor: n <= level ? "#6A0DAD" : "#E9E3EE",
          }}
        />
      ))}
    </Box>
  );
}

export default function ModernSelect({
  value,
  onChange,
  options,
  placeholder = "Select an option",
  disabled = false,
  label,
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Select
      fullWidth
      displayEmpty
      value={value}
      disabled={disabled}
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      onChange={(e) => onChange(String(e.target.value))}
      inputProps={{ "aria-label": label || placeholder }}
      IconComponent={ChevronDown}
      renderValue={(selected) => {
        const option = options.find((o) => o.value === selected);
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            {option?.level && <LevelBars level={option.level} />}
            <span style={{ color: option ? "#18181B" : "#9CA3AF" }}>
              {option?.label || selected || placeholder}
            </span>
          </Box>
        );
      }}
      sx={{
        fontFamily: "inherit",
        fontSize: "14px",
        borderRadius: "12px",
        backgroundColor: "#fff",
        transition: "box-shadow 180ms ease",
        "& .MuiSelect-select": {
          padding: "15px 16px",
        },
        "& .MuiOutlinedInput-notchedOutline": {
          borderColor: "#E1DDE5",
        },
        "&:hover .MuiOutlinedInput-notchedOutline": {
          borderColor: "#B99ACC",
        },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
          borderColor: "#6A0DAD",
          borderWidth: "1px",
        },
        "&.Mui-focused": {
          boxShadow: "0 0 0 4px rgba(106,13,173,0.07)",
        },
        "& .MuiSelect-icon": {
          right: 14,
          width: 18,
          color: "#82778B",
        },
      }}
      MenuProps={{
        transitionDuration: 180,
        PaperProps: {
          sx: {
            mt: 1,
            maxHeight: 320,
            borderRadius: "14px",
            border: "1px solid #EDE8F1",
            boxShadow: "0 12px 40px rgba(35,15,50,0.12)",
            "& .MuiList-root": {
              padding: "6px",
            },
          },
        },
      }}
    >
      {options.map((option) => (
        <MenuItem
          key={option.value}
          value={option.value}
          sx={{
            borderRadius: "9px",
            padding: "12px",
            fontFamily: "inherit",
            whiteSpace: "normal",
            "&:hover": {
              backgroundColor: "#FAF7FC",
            },
            "&.Mui-selected, &.Mui-selected:hover": {
              backgroundColor: "#F3EAF9",
            },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, width: "100%" }}>
            {option.level && <LevelBars level={option.level} />}
            <Box sx={{ flex: 1 }}>
              <Box sx={{ fontSize: 14, fontWeight: 500 }}>
                {option.label}
              </Box>
              {option.description && (
                <Box sx={{ fontSize: 12, color: "#817888", mt: 0.4 }}>
                  {option.description}
                </Box>
              )}
            </Box>
            {value === option.value && (
              <Check size={17} color="#6A0DAD" />
            )}
          </Box>
        </MenuItem>
      ))}
    </Select>
  );
}
