import { cn } from "@/lib/cn";
import { Button, type ButtonProps } from "./button";

const sizes = { sm: "size-9", md: "size-11", lg: "size-13" } as const;

export type IconButtonProps = Omit<ButtonProps, "aria-label" | "loading"> & {
  /** Says what the button does; an icon alone has no accessible name. */
  label: string;
};

export function IconButton({ label, className, variant = "ghost", size, ...props }: IconButtonProps) {
  return (
    <Button
      aria-label={label}
      variant={variant}
      size={size}
      className={cn("p-0 [&_svg]:size-5", sizes[size ?? "md"], className)}
      {...props}
    />
  );
}
