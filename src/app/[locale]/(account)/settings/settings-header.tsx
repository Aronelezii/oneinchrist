/** Heading for a settings page; static, so it prerenders. */
export function SettingsHeader({ title, description }: { title: string; description: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-3xl font-extrabold text-navy">{title}</h1>
      <p className="mt-2 leading-7 text-slate">{description}</p>
    </header>
  );
}
