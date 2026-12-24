"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FoundingBadge from "@/components/FoundingBadge";
import { CATEGORIES, categoryLabel, categoryTags, formatPrice, getCategory, isCategory, isStyle, styleLabel } from "@/lib/categories";

type ProListing = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  location_city: string | null;
  business_name: string | null;
  bio: string | null;
  location_type: string;
  average_rating: number;
  total_reviews: number;
  founding_number: number | null;
  categories: string[];
  other_category: string | null;
  styles: string[];
  from_pence: number | null;
};

export default function SearchPage() {
  const [pros, setPros] = useState<ProListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [locationFilter, setLocationFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "mobile" | "salon">("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [styleFilter, setStyleFilter] = useState("");

  function updateUrl(category: string, style: string) {
    const url = new URL(window.location.href);
    if (category) url.searchParams.set("category", category);
    else url.searchParams.delete("category");
    if (style) url.searchParams.set("style", style);
    else url.searchParams.delete("style");
    window.history.replaceState(null, "", url.toString());
  }

  function chooseCategory(slug: string) {
    setCategoryFilter(slug);
    setStyleFilter("");
    updateUrl(slug, "");
  }

  function chooseStyle(slug: string) {
    setStyleFilter(slug);
    updateUrl(categoryFilter, slug);
  }

  useEffect(() => {
    async function loadPros() {
      setLoading(true);
      const { data: proProfiles } = await supabase.from("professional_profiles").select("*").eq("accepting_bookings", true);
      // Read ?category= from the link (for example from the homepage service buttons).
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get("category");
      if (isCategory(fromUrl)) {
        setCategoryFilter(fromUrl);
        const styleFromUrl = params.get("style");
        if (isStyle(fromUrl, styleFromUrl)) setStyleFilter(styleFromUrl);
      }
      if (!proProfiles) { setLoading(false); return; }
      const userIds = proProfiles.map((p) => p.user_id);
      if (userIds.length === 0) { setPros([]); setLoading(false); return; }
      const { data: userProfiles } = await supabase.from("profiles").select("id, first_name, last_name, location_city").in("id", userIds);
      const { data: services } = await supabase.from("services").select("professional_id, category, style, price_pence").in("professional_id", userIds);
      const merged: ProListing[] = proProfiles.map((p) => {
        const user = userProfiles?.find((u) => u.id === p.user_id);
        return {
          id: p.user_id,
          first_name: user?.first_name || null,
          last_name: user?.last_name || null,
          location_city: user?.location_city || null,
          business_name: p.business_name,
          bio: p.bio,
          location_type: p.location_type || "mobile",
          average_rating: p.average_rating || 0,
          total_reviews: p.total_reviews || 0,
          founding_number: p.founding_number ?? null,
          categories: Array.from(new Set([
            ...((p.service_categories || []) as string[]),
            ...(services || []).filter((sv) => sv.professional_id === p.user_id).map((sv) => sv.category as string),
          ])).filter(isCategory),
          other_category: p.other_category || null,
          styles: (services || [])
            .filter((sv) => sv.professional_id === p.user_id && sv.style)
            .map((sv) => `${sv.category}/${sv.style}`),
          from_pence: (services || [])
            .filter((sv) => sv.professional_id === p.user_id && sv.price_pence != null)
            .reduce<number | null>((min, sv) => (min === null || sv.price_pence < min ? sv.price_pence : min), null),
        };
      });
      setPros(merged);
      setLoading(false);
    }
    loadPros();
  }, []);

  const filtered = pros.filter((pro) => {
    if (locationFilter && pro.location_city) {
      if (!pro.location_city.toLowerCase().includes(locationFilter.toLowerCase())) return false;
    }
    if (locationFilter && !pro.location_city) return false;
    if (typeFilter !== "all") {
      if (typeFilter === "mobile" && pro.location_type === "salon") return false;
      if (typeFilter === "salon" && pro.location_type === "mobile") return false;
    }
    if (categoryFilter && !pro.categories.includes(categoryFilter)) return false;
    if (categoryFilter && styleFilter && !pro.styles.includes(`${categoryFilter}/${styleFilter}`)) return false;
    return true;
  });

  return (
    <>
      <Header />
      <main className="min-h-[calc(100vh-200px)]">
        <section className="bg-gradient-to-b from-[#F5EDE6] to-[#DDB4B0] py-12">
          <div className="max-w-4xl mx-auto px-6">
            <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#2A2521] mb-3 text-center">Find your specialist</h1>
            <p className="text-[#3D2F2A] text-center mb-8">Browse Black beauty and grooming professionals across the UK.</p>
            <div className="bg-white rounded-2xl p-4 shadow-lg space-y-3">
              <input type="text" value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} placeholder="City (e.g. London, Manchester, Birmingham)" className="w-full px-4 py-3 rounded-xl bg-[#F5EDE6] border border-[#E8DCD0] outline-none focus:border-[#B8746E] text-[#2A2521]"/>
              <div className="grid grid-cols-3 gap-2">
                {(["all", "mobile", "salon"] as const).map((opt) => (
                  <button key={opt} type="button" onClick={() => setTypeFilter(opt)} className={`py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition ${typeFilter === opt ? "bg-[#3D2F2A] text-white" : "bg-[#F5EDE6] text-[#3D2F2A] border border-[#E8DCD0]"}`}>
                    {opt === "all" ? "All" : opt === "mobile" ? "Comes to you" : "Salon"}
                  </button>
                ))}
              </div>
              <div className="-mx-4 px-4 overflow-x-auto">
                <div className="flex gap-2 w-max pb-1">
                  {[{ slug: "", label: "All services" }, ...CATEGORIES].map((c) => (
                    <button key={c.slug || "all"} type="button" aria-pressed={categoryFilter === c.slug} onClick={() => chooseCategory(c.slug)} className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition border ${categoryFilter === c.slug ? "bg-[#3D2F2A] text-white border-[#3D2F2A]" : "bg-white text-[#3D2F2A] border-[#E8DCD0] hover:border-[#3D2F2A]"}`}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
              {(getCategory(categoryFilter)?.styles.length ?? 0) > 0 && (
                <div>
                  <label htmlFor="style-filter" className="sr-only">Style</label>
                  <select id="style-filter" value={styleFilter} onChange={(e) => chooseStyle(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-[#F5EDE6] border border-[#E8DCD0] outline-none focus:border-[#B8746E] text-[#2A2521]">
                    <option value="">Any {categoryLabel(categoryFilter).toLowerCase()} style</option>
                    {getCategory(categoryFilter)?.styles.map((st) => (
                      <option key={st.slug} value={st.slug}>{st.label}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </section>
        <section className="max-w-4xl mx-auto px-6 py-10">
          {loading ? (
            <p className="text-center text-[#6B5F58]">Loading pros...</p>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-[#2A2521] font-serif text-xl mb-2">{styleFilter ? `No pros offering ${styleLabel(categoryFilter, styleFilter).toLowerCase()} yet` : categoryFilter ? `No ${categoryLabel(categoryFilter).toLowerCase()} pros yet` : "No professionals found"}</p>
              <p className="text-sm text-[#6B5F58]">Try adjusting your filters, or check back soon as more pros join.</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-[#6B5F58] mb-6">{filtered.length} {filtered.length === 1 ? "professional" : "professionals"} found</p>
              <div className="space-y-4">
                {filtered.map((pro) => {
                  const displayName = pro.business_name || `${pro.first_name || ""} ${pro.last_name || ""}`.trim() || "Professional";
                  const initials = `${pro.first_name?.[0] || ""}${pro.last_name?.[0] || ""}`.toUpperCase();
                  return (
                    <Link key={pro.id} href={`/pros/${pro.id}`} className="block bg-white border border-[#E8DCD0] rounded-2xl p-5 hover:border-[#B8746E] transition">
                      <div className="flex gap-4">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#DDB4B0] to-[#B8746E] flex items-center justify-center text-white font-serif text-xl font-semibold flex-shrink-0">
                          {initials || "?"}
                        </div>
                        <div className="flex-1 min-w-0">
                          {pro.founding_number && <div className="mb-1"><FoundingBadge number={pro.founding_number} /></div>}
                          <h3 className="font-serif text-lg font-semibold text-[#2A2521] truncate">{displayName}</h3>
                          <p className="text-xs text-[#6B5F58] mb-2">
                            {pro.location_city || "Location not set"}
                            {" - "}
                            {pro.location_type === "mobile" && "Mobile"}
                            {pro.location_type === "salon" && "Salon"}
                            {pro.location_type === "either" && "Mobile and salon"}
                          </p>
                          {pro.categories.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mb-2">
                              {categoryTags(pro.categories, pro.other_category).map((t) => (
                                <span key={t.slug} className="text-[11px] px-2 py-0.5 rounded-full bg-[#F5EDE6] text-[#3D2F2A]">{t.label}</span>
                              ))}
                            </div>
                          )}
                          {pro.bio && <p className="text-sm text-[#3D2F2A] line-clamp-2">{pro.bio}</p>}
                          <div className="flex items-center gap-3 mt-2 text-xs">
                            <span className="text-[#B8746E] font-semibold">
                              {pro.average_rating > 0 ? `${pro.average_rating.toFixed(1)} stars` : "New"}
                            </span>
                            {pro.from_pence !== null && (
                              <span className="text-[#2A2521] font-semibold">From {formatPrice(pro.from_pence)}</span>
                            )}
                            {pro.total_reviews > 0 && (
                              <span className="text-[#6B5F58]">{pro.total_reviews} {pro.total_reviews === 1 ? "review" : "reviews"}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}