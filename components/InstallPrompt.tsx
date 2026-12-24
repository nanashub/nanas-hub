"use client";

import { useEffect, useState } from "react";

// A small banner on phones inviting people to add Nana's Hub to their home screen.
// - Android / Chrome: uses the browser's own install pop-up.
// - iPhone / iPad: shows how to do it from the Share menu (Apple has no install pop-up).
// - Hidden if already installed, inside Instagram/TikTok/Facebook's built-in browser
//   (they can't install apps), or for 30 days after someone closes it.

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const DISMISS_KEY = "nh-install-dismissed";
const DISMISS_DAYS = 30;

function recentlyDismissed() {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return at > 0 && Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

export default function InstallPrompt() {
  const [mode, setMode] = useState<"hidden" | "android" | "ios">("hidden");
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const [showSteps, setShowSteps] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    const installed =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const inAppBrowser = /Instagram|FBAN|FBAV|TikTok|musical_ly|Snapchat|Line\//i.test(ua);
    const isPhone = window.matchMedia("(max-width: 768px)").matches;
    if (installed || inAppBrowser || !isPhone || recentlyDismissed()) return;

    const isIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (isIOS) {
      // Wait a few seconds so the banner doesn't cover the page straight away.
      timer = setTimeout(() => setMode("ios"), 4000);
      return () => clearTimeout(timer);
    }

    function onBeforeInstall(e: Event) {
      e.preventDefault();
      setInstallEvent(e as InstallEvent);
      timer = setTimeout(() => setMode("android"), 4000);
    }
    function onInstalled() {
      setMode("hidden");
    }
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  function dismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Private browsing: just hide it for now.
    }
    setMode("hidden");
  }

  async function install() {
    if (!installEvent) return;
    await installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    setInstallEvent(null);
    if (outcome === "accepted") setMode("hidden");
    else dismiss();
  }

  if (mode === "hidden") return null;

  return (
    <div
      role="dialog"
      aria-label="Add Nana's Hub to your home screen"
      className="fixed inset-x-0 bottom-0 z-50 px-3 pb-[calc(env(safe-area-inset-bottom,0px)+12px)] pointer-events-none"
    >
      <div className="max-w-md mx-auto bg-[#FBF8F5] border border-[#E8DCD0] rounded-2xl shadow-[0_8px_30px_rgba(42,37,33,0.15)] p-4 pointer-events-auto">
        <div className="flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon-192.png" alt="" width={44} height={44} className="rounded-xl shrink-0 border border-[#E8DCD0]" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-[#2A2521] text-sm">Get the Nana&apos;s Hub app</p>
            <p className="text-xs text-[#6B5F58] mt-0.5">
              Add it to your home screen to find pros and check your profile in one tap.
            </p>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close"
            className="text-[#6B5F58] hover:text-[#2A2521] text-xl leading-none -mt-1 px-1"
          >
            ×
          </button>
        </div>

        {mode === "android" && (
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              onClick={install}
              className="flex-1 bg-[#3D2F2A] text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-[#5A4640] transition"
            >
              Add to home screen
            </button>
            <button type="button" onClick={dismiss} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#6B5F58]">
              Not now
            </button>
          </div>
        )}

        {mode === "ios" &&
          (showSteps ? (
            <ol className="mt-3 space-y-2 text-sm text-[#3D2F2A]">
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#3D2F2A] text-white text-[11px] font-bold flex items-center justify-center shrink-0">1</span>
                <span>
                  Tap the <strong className="font-semibold">Share</strong> button{" "}
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="inline w-4 h-4 -mt-1 text-[#2A6FDB]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
                  </svg>{" "}
                  at the bottom (or top) of Safari
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#3D2F2A] text-white text-[11px] font-bold flex items-center justify-center shrink-0">2</span>
                <span>Scroll down and tap <strong className="font-semibold">Add to Home Screen</strong></span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#3D2F2A] text-white text-[11px] font-bold flex items-center justify-center shrink-0">3</span>
                <span>Tap <strong className="font-semibold">Add</strong></span>
              </li>
            </ol>
          ) : (
            <div className="flex gap-2 mt-3">
              <button
                type="button"
                onClick={() => setShowSteps(true)}
                className="flex-1 bg-[#3D2F2A] text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-[#5A4640] transition"
              >
                Show me how
              </button>
              <button type="button" onClick={dismiss} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#6B5F58]">
                Not now
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}
