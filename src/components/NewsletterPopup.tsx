"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import NewsletterSignup from "@/components/NewsletterSignup";

// Shows the newsletter signup once, after a visitor has read for a while.
// Closing it hides it for 30 days; signing up (here or anywhere) hides it for good.
const DISMISS_KEY = "veritat_popup_dismissed_at";
export const SUBSCRIBED_KEY = "veritat_subscribed";
const DISMISS_DAYS = 30;
const DELAY_MS = 20000;
const SCROLL_SHARE = 0.5;
const SKIP_PATHS = ["/login", "/dashboard", "/admin", "/reset-password", "/producer", "/go"];

function shouldShow(): boolean {
  try {
    if (localStorage.getItem(SUBSCRIBED_KEY)) return false;
    const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return !at || Date.now() - at > DISMISS_DAYS * 86400000;
  } catch {
    return false;
  }
}

export default function NewsletterPopup() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const skip = SKIP_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));

  useEffect(() => {
    if (skip || !shouldShow()) return;
    let shown = false;
    const show = () => {
      if (shown || !shouldShow()) return;
      shown = true;
      setOpen(true);
      cleanup();
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= SCROLL_SHARE) show();
    };
    const timer = window.setTimeout(show, DELAY_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    function cleanup() {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    }
    return cleanup;
  }, [skip]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    try {
      if (!localStorage.getItem(SUBSCRIBED_KEY)) localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {}
    setOpen(false);
  }

  if (!open || skip) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-olive-950/40 p-0 sm:items-center sm:p-4"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sign up for The Olive Vine newsletter"
        className="relative w-full max-w-lg rounded-t-2xl bg-cream shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full text-2xl leading-none text-olive-600 hover:bg-olive-100 hover:text-olive-900"
        >
          ×
        </button>
        <NewsletterSignup
          source="popup"
          heading="The Olive Vine"
          blurb="One email a month from Julie: new harvests, producer stories, and how to spot a bottle worth buying."
        />
      </div>
    </div>
  );
}
