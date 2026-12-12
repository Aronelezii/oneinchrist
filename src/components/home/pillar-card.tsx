import type { LucideIcon } from "lucide-react";

type PillarCardProps = {
  icon: LucideIcon;
  index: number;
  name: string;
  title: string;
  description: string;
};

export function PillarCard({ icon: Icon, index, name, title, description }: PillarCardProps) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white p-7 shadow-soft transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-navy/15 hover:shadow-lift">
      <div className="flex items-center justify-between">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-navy text-white transition-colors duration-300 group-hover:bg-blue">
          <Icon aria-hidden="true" className="size-5.5" />
        </span>
        <span aria-hidden="true" className="font-heading text-sm font-bold text-line">
          0{index}
        </span>
      </div>
      <h3 className="mt-8 text-eyebrow text-blue">{name}</h3>
      <p className="mt-3 font-heading text-xl leading-snug font-bold text-navy">{title}</p>
      <p className="mt-3 text-[0.95rem] leading-7 text-slate">{description}</p>
      <span
        aria-hidden="true"
        className="absolute inset-x-7 bottom-0 h-0.5 origin-left scale-x-0 rounded-full bg-gold transition-transform duration-300 group-hover:scale-x-100"
      />
    </article>
  );
}
