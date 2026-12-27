"use client";

import { Select } from "@/components/ui/select";

type SortSelectProps<T extends string> = {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string }[];
};

export function SortSelect<T extends string>({ label, value, onChange, options }: SortSelectProps<T>) {
  return (
    <div className="w-52">
      <Select aria-label={label} value={value} onChange={(event) => onChange(event.target.value as T)} options={options} />
    </div>
  );
}
