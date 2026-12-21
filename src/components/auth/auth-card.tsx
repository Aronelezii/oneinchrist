import { Eyebrow } from "@/components/shared/eyebrow";
import { cn } from "@/lib/utils";

/** The white card that holds an authentication form, with its heading. */
export function AuthCard({
  eyebrow,
  title,
  description,
  children,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto max-w-xl rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-10",
        "animate-in fade-in-0 slide-in-from-bottom-2 duration-500 motion-reduce:animate-none",
        className,
      )}
    >
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h1 className={cn("text-3xl font-extrabold text-navy sm:text-[2.1rem]", eyebrow && "mt-4")}>{title}</h1>
      {description && <p className="mt-3 text-[1.05rem] leading-7 text-slate">{description}</p>}
      <div className="mt-8">{children}</div>
    </div>
  );
}
