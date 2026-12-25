import { footer } from "@/content";

export function Footer() {
  return (
    <footer className="surface-deep pb-12 pt-6 text-sm leading-relaxed text-muted">
      <div className="shell flex flex-col gap-2 md:flex-row md:justify-between md:gap-8">
        <p>{footer.left}</p>
        <p>{footer.right}</p>
      </div>
    </footer>
  );
}
