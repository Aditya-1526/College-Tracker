import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">404</p>
      <h1 className="mt-3 text-3xl font-semibold text-ink">Page not found</h1>
      <p className="mt-2 text-muted">The page you are looking for is unavailable or has moved.</p>
      <Button asChild href="/" className="mt-6">
        Browse colleges
      </Button>
    </section>
  );
}
