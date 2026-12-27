"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";

export type SwitchProps = {
  /** The visible text beside the switch, which also names it. */
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

/** A setting that takes effect at once. The whole row can be pressed. */
export function Switch({ label, checked, onChange }: SwitchProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 text-body-sm">
      {label}
      <BaseSwitch.Root
        checked={checked}
        onCheckedChange={onChange}
        className="flex h-6.5 w-11 shrink-0 cursor-pointer rounded-full border border-line-strong bg-surface-muted p-0.5 transition-colors data-checked:border-primary data-checked:bg-primary"
      >
        <BaseSwitch.Thumb className="size-5 rounded-full bg-line-strong transition-transform data-checked:translate-x-4.5 data-checked:bg-surface rtl:data-checked:-translate-x-4.5" />
      </BaseSwitch.Root>
    </label>
  );
}
