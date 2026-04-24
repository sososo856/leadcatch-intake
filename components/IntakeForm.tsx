"use client";

import { useSearchParams } from "next/navigation";
import { useState, FormEvent } from "react";

const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"];

const TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Phoenix",
  "America/Los_Angeles",
  "America/Anchorage",
  "Pacific/Honolulu",
];

type FormState = {
  business_name: string;
  phone: string;
  hours: string;
  service_area: string;
  state: string;
  zip: string;
  services: string;
  calendar_preference: string;
  calendar_email: string;
  timezone: string;
  decline_types: string;
};

const initialState: FormState = {
  business_name: "",
  phone: "",
  hours: "",
  service_area: "",
  state: "",
  zip: "",
  services: "",
  calendar_preference: "Google Calendar",
  calendar_email: "",
  timezone: "America/New_York",
  decline_types: "",
};

export default function IntakeForm() {
  const searchParams = useSearchParams();
  const stripeCustomerId = searchParams.get("stripe_customer_id") ?? "";

  const [form, setForm] = useState<FormState>(initialState);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!stripeCustomerId) {
    return (
      <div className="rounded-lg border border-red-900 bg-red-950/30 p-6 text-red-200">
        <p className="font-medium">Invalid link.</p>
        <p className="mt-2 text-sm text-red-300">
          Your link is missing identifying information. Contact{" "}
          <a
            href="mailto:alex@leadcatch.homes"
            className="underline hover:text-red-100"
          >
            alex@leadcatch.homes
          </a>{" "}
          and we'll send a new one.
        </p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="rounded-lg border border-green-900 bg-green-950/30 p-6 text-green-200">
        <p className="text-lg font-semibold">Thanks — we've got everything.</p>
        <p className="mt-3">
          Your system will be live within 48 hours. You'll get a text from your
          new business number shortly.
        </p>
      </div>
    );
  }

  const update = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [key]: e.target.value });

  const validate = (): string | null => {
    if (!form.business_name.trim()) return "Business name is required.";
    const phoneDigits = form.phone.replace(/\D/g, "");
    if (phoneDigits.length < 10) return "Phone number must have at least 10 digits.";
    if (!form.hours.trim()) return "Business hours are required.";
    if (!form.service_area.trim()) return "Service area is required.";
    if (!form.state) return "State is required.";
    if (!/^\d{5}$/.test(form.zip)) return "ZIP must be 5 digits.";
    if (!form.services.trim()) return "Services description is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.calendar_email)) return "Calendar email looks invalid.";
    if (!form.timezone) return "Timezone is required.";
    return null;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const v = validate();
    if (v) { setError(v); return; }

    setSubmitting(true);
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, stripe_customer_id: stripeCustomerId }),
      });
      if (!res.ok) {
        const body = await res.text();
        throw new Error(body || `HTTP ${res.status}`);
      }
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed. Try again or email alex@leadcatch.homes.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Field label="Business name" required>
        <input type="text" value={form.business_name} onChange={update("business_name")} className={inputCls} />
      </Field>

      <Field label="Business phone (the number customers currently call)" required>
        <input type="tel" value={form.phone} onChange={update("phone")} placeholder="(555) 555-5555" className={inputCls} />
      </Field>

      <Field label="Business hours" required hint="e.g. Mon-Fri 8am-6pm, Sat 9am-1pm">
        <input type="text" value={form.hours} onChange={update("hours")} className={inputCls} />
      </Field>

      <Field label="Service area" required hint="e.g. Dallas-Fort Worth metro, 50-mile radius of Austin">
        <input type="text" value={form.service_area} onChange={update("service_area")} className={inputCls} />
      </Field>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field label="State" required>
          <select value={form.state} onChange={update("state")} className={inputCls}>
            <option value="">Select state</option>
            {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="ZIP" required>
          <input type="text" inputMode="numeric" maxLength={5} value={form.zip} onChange={update("zip")} className={inputCls} />
        </Field>
      </div>

      <Field label="Services offered" required hint="Free-form — e.g. residential roof replacement, storm damage, gutter install, repairs">
        <textarea rows={3} value={form.services} onChange={update("services")} className={inputCls} />
      </Field>

      <Field label="Calendar preference" required>
        <select value={form.calendar_preference} onChange={update("calendar_preference")} className={inputCls}>
          <option>Google Calendar</option>
          <option>Calendly</option>
          <option>None</option>
        </select>
      </Field>

      <Field label="Calendar email" required hint="The email your calendar is under — we'll send your setup report here too">
        <input type="email" value={form.calendar_email} onChange={update("calendar_email")} className={inputCls} />
      </Field>

      <Field label="Timezone" required>
        <select value={form.timezone} onChange={update("timezone")} className={inputCls}>
          {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
        </select>
      </Field>

      <Field label="Job types you don't accept" hint="Optional — e.g. flat roofs only, no metal roofing, no repairs under $500">
        <textarea rows={2} value={form.decline_types} onChange={update("decline_types")} className={inputCls} />
      </Field>

      {error && (
        <div className="rounded-md border border-red-900 bg-red-950/30 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-md bg-brand-accent px-6 py-3 font-medium text-black transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Submitting…" : "Activate my system"}
      </button>

      <p className="text-center text-xs text-brand-muted">
        Questions? Email alex@leadcatch.homes
      </p>
    </form>
  );
}

const inputCls =
  "w-full rounded-md border border-gray-700 bg-brand-surface px-3 py-2 text-brand-text placeholder-gray-500 focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent";

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-brand-text">
        {label}
        {required && <span className="ml-1 text-brand-accent">*</span>}
      </span>
      {hint && <span className="mb-2 block text-xs text-brand-muted">{hint}</span>}
      {children}
    </label>
  );
}
