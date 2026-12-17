"use client";

import { useState } from "react";
import { getSupabase } from "@/lib/supabase";

// Kit (kit.com) form "Veritat newsletter". Kit sends the confirmation
// email from julie@veritat.com; nobody is added until they click it.
const KIT_FORM_ID = "10314611";

async function addToKit(email: string, firstName: string) {
  const body = new FormData();
  body.append("email_address", email);
  if (firstName) body.append("fields[first_name]", firstName);
  const res = await fetch(`https://app.kit.com/forms/${KIT_FORM_ID}/subscriptions`, {
    method: "POST",
    headers: { Accept: "application/json" },
    body,
  });
  if (!res.ok) throw new Error(`Kit ${res.status}`);
}

interface Props {
  /** Where on the site this form sits — helps you see what converts. */
  source: string;
  variant?: "panel" | "inline";
  heading?: string;
  blurb?: string;
}

export default function NewsletterSignup({
  source,
  variant = "panel",
  heading = "The Olive Vine",
  blurb = "New harvests, producer stories, and how to spot a bottle worth buying. A few times a month, never spam.",
}: Props) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  // Bot protection: hidden field plus a minimum fill time
  const [website, setWebsite] = useState("");
  const [openedAt] = useState(() => Date.now());

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    const [local, domain] = email.trim().toLowerCase().split("@");
    const dotTrick = domain === "gmail.com" && (local?.match(/\./g)?.length ?? 0) >= 3;
    if (website.trim() || Date.now() - openedAt < 3000 || dotTrick) {
      // Quietly show success so bots learn nothing
      setState("done");
      setMessage("Almost done. Please check your inbox.");
      return;
    }
    setState("saving");
    try {
      const cleanEmail = email.trim().toLowerCase();
      const firstName = name.trim();
      const supabase = getSupabase();
      const { error } = await supabase.from("subscribers").insert({
        email: cleanEmail,
        name: firstName || null,
        source,
      });
      // 23505 = already in our records; still send them to Kit to confirm
      if (error && error.code !== "23505") throw error;
      await addToKit(cleanEmail, firstName);
      try {
        localStorage.setItem("veritat_subscribed", "1");
      } catch {}
      setState("done");
      setMessage("Almost done. Please check your inbox.");
    } catch {
      setState("error");
      setMessage("Something went wrong. Try again in a moment?");
    }
  }

  if (state === "done") {
    return (
      <div
        className={
          variant === "panel"
            ? "card p-7 text-center"
            : "rounded-xl border border-olive-200 bg-white p-5 text-center"
        }
      >
        <p className="text-2xl">🫒</p>
        <p className="mt-2 font-serif text-xl font-bold text-olive-900">{message}</p>
        <p className="mt-1 text-sm text-olive-600">
          We just sent you an email from julie@veritat.com. Click the button in it to confirm,
          and you're on the list. If you don't see it, check your spam folder.
        </p>
      </div>
    );
  }

  return (
    <div
      className={
        variant === "panel"
          ? "card p-7"
          : "rounded-xl border border-olive-200 bg-white p-5"
      }
    >
      <h3 className="font-serif text-2xl font-bold text-olive-900">{heading}</h3>
      <p className="mt-1 text-sm leading-relaxed text-olive-600">{blurb}</p>

      <form onSubmit={subscribe} className="mt-4 space-y-3">
        <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            className="input sm:max-w-[10rem]"
            placeholder="First name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="input"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button className="btn-primary shrink-0" disabled={state === "saving"}>
            {state === "saving" ? "One moment…" : "Subscribe"}
          </button>
        </div>
        {state === "error" && <p className="text-sm text-red-700">{message}</p>}
        <p className="text-xs text-olive-500">
          No spam, ever. Unsubscribe with one click. We never sell or share your email.
        </p>
      </form>
    </div>
  );
}
