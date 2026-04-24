import { Suspense } from "react";
import IntakeForm from "../components/IntakeForm";

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-12">
      <header className="mb-10">
        <div className="mb-2 text-xs uppercase tracking-widest text-brand-muted">
          LeadCatch AI
        </div>
        <h1 className="text-3xl font-semibold text-brand-text sm:text-4xl">
          Tell us about your business
        </h1>
        <p className="mt-3 text-brand-muted">
          Takes 2 minutes. Your system goes live within 48 hours of submission.
        </p>
      </header>
      <Suspense fallback={<div className="text-brand-muted">Loading…</div>}>
        <IntakeForm />
      </Suspense>
    </main>
  );
}
