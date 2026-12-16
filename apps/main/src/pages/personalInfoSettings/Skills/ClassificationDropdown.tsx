import React from "react";
import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import { Check } from "lucide-react";

interface Option {
  id: number;
  name: string;
}

interface Props {
  label: string;
  placeholder: string;
  options: Option[];
  selected: number[];
  onChange: (ids: number[]) => void;
}

export default function ClassificationDropdown({
  label,
  placeholder,
  options,
  selected,
  onChange,
}: Props) {
  return (
    <div className="mb-5 min-w-0">
      <label className="block font-medium mb-3">
        {label}
      </label>

      <Autocomplete
        multiple
        fullWidth
        disableCloseOnSelect
        options={options}
        value={options.filter(item => selected.includes(item.id))}
        getOptionLabel={item => item.name}
        isOptionEqualToValue={(option, value) => option.id === value.id}
        onChange={(_, items) => {
          const inactive = selected.filter(
            id => !options.some(option => option.id === id)
          );
          onChange([...inactive, ...items.map(item => item.id)]);
        }}
        noOptionsText="No matching results"
        renderOption={(props, option, state) => {
          const { key, ...rest } = props;
          return (
            <li key={key} {...rest}>
              <span style={{ flex: 1 }}>{option.name}</span>
              {state.selected && <Check size={17} color="#6A0DAD" />}
            </li>
          );
        }}
        renderInput={params => (
          <TextField
            {...params}
            placeholder={selected.length ? "" : placeholder}
            inputProps={{
              ...params.inputProps,
              "aria-label": label,
            }}
          />
        )}
        sx={{
          "& .MuiOutlinedInput-root": {
            borderRadius: "12px",
            minHeight: "52px",
            backgroundColor: "#fff",
            padding: "8px 12px",
            fontFamily: "inherit",
            transition: "box-shadow .2s ease, border-color .2s ease",
          },
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#dedbe3",
          },
          "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#6A0DAD",
            borderWidth: "1px",
          },
          "& .MuiOutlinedInput-root.Mui-focused": {
            boxShadow: "0 0 0 3px #6a0dad0d",
          },
          "& .MuiChip-root": {
            backgroundColor: "#f2e8fa",
            color: "#6A0DAD",
            fontFamily: "inherit",
            borderRadius: "8px",
          },
          "& .MuiChip-deleteIcon": {
            color: "#6A0DAD",
          },
          "& .MuiAutocomplete-input": {
            fontSize: "16px",
          },
        }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              borderRadius: "12px",
              border: "1px solid #eee7f2",
              boxShadow: "0 12px 35px #29113d15",
              "& .MuiAutocomplete-option": {
                fontFamily: "inherit",
                fontSize: "14px",
                padding: "12px 16px",
              },
              "& .MuiAutocomplete-option[aria-selected='true']": {
                backgroundColor: "#f5edf9",
              },
            },
          },
          listbox: {
            sx: { maxHeight: 280 },
          },
        }}
      />
    </div>
  );
}
