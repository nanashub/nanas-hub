// "Founding pro" badge for the first 50 professionals on Nana's Hub.
export const FOUNDING_SPOTS = 50;

export default function FoundingBadge({
  number,
  size = "sm",
}: {
  number: number | null | undefined;
  size?: "sm" | "md";
}) {
  if (!number) return null;
  const sizing = size === "md" ? "text-xs px-3 py-1" : "text-[10px] px-2 py-0.5";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-[#3D2F2A] text-[#F5EDE6] font-semibold uppercase tracking-wider whitespace-nowrap ${sizing}`}
      title={`One of the first ${FOUNDING_SPOTS} professionals on Nana's Hub`}
    >
      <span aria-hidden="true" className="text-[#DDB4B0]">✦</span>
      Founding pro{size === "md" ? ` #${number}` : ""}
    </span>
  );
}
