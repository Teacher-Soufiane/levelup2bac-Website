"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

const KEY = "theme";
const isAdmin = (path: string) => /^\/[a-z]{2}\/admin(\/|$)/.test(path);

/** Runs before the page paints, so a dark-mode visitor never sees a white flash. */
export const themeScript = `try{if(localStorage.getItem("${KEY}")==="dark"&&!/^\\/[a-z]{2}\\/admin(\\/|$)/.test(location.pathname))document.documentElement.classList.add("dark")}catch(e){}`;

const EVENT = "themechange";
function readSaved() {
  try {
    return localStorage.getItem(KEY) === "dark";
  } catch {
    return false;
  }
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Moon / sun button in the header. Admin pages always stay light. */
export function ThemeToggle({ labels }: { labels: { dark: string; light: string } }) {
  const pathname = usePathname();
  const dark = useSyncExternalStore(subscribe, readSaved, () => false);

  // Admin pages stay light; leaving them brings the saved choice back.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark && !isAdmin(pathname));
  }, [dark, pathname]);

  if (isAdmin(pathname)) return null;

  function flip() {
    try {
      localStorage.setItem(KEY, dark ? "light" : "dark");
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  }

  const label = dark ? labels.light : labels.dark;
  return (
    <button
      type="button"
      onClick={flip}
      aria-label={label}
      title={label}
      aria-pressed={dark}
      className="theme-toggle flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-navy-800 transition hover:bg-navy-50"
    >
      <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        ) : (
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        )}
      </svg>
    </button>
  );
}
