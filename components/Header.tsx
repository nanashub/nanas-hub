"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";

export default function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession();
      setIsLoggedIn(!!session);
      setLoaded(true);
    }
    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return (
    <header className="border-b border-[#E8DCD0] bg-[#FBF8F5]">
      <div className="max-w-6xl mx-auto px-3 min-[360px]:px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="shrink-0 font-serif text-[21px] min-[360px]:text-[24px] sm:text-[28px] font-semibold leading-none tracking-[-0.01em] text-[#2A2521] hover:opacity-80 transition"
          aria-label="Nana's Hub home"
        >
          <span className="text-[#B8746E]">Nana&rsquo;s</span> Hub
        </Link>
        {loaded && (
          <nav className="flex items-center gap-2 min-[360px]:gap-3 sm:gap-4 whitespace-nowrap">
            <Link
              href="/pros"
              className="text-xs uppercase tracking-wider sm:tracking-widest text-[#3D2F2A] hover:text-[#B8746E] transition"
            >
              Browse
            </Link>
            {isLoggedIn ? (
              <Link
                href="/account"
                className="text-xs uppercase tracking-wider sm:tracking-widest text-[#3D2F2A] font-semibold hover:text-[#B8746E] transition"
              >
                My account
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-xs uppercase tracking-wider sm:tracking-widest text-[#3D2F2A] hover:text-[#B8746E] transition"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="text-xs uppercase tracking-wider sm:tracking-widest bg-[#3D2F2A] text-white px-2.5 min-[360px]:px-3 sm:px-4 py-2 rounded-full font-semibold hover:bg-[#5A4640] transition"
                >
                  Sign up
                </Link>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}