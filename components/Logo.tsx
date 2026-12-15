import Link from "next/link";

/** テキストロゴ「Scene.」 セリフ体＋シャンパンゴールドのピリオド */
export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const text = size === "lg" ? "text-5xl" : "text-[1.9rem]";
  return (
    <Link href="/" aria-label="Scene. トップページへ" className={`font-display ${text} leading-none font-medium tracking-tight text-forest`}>
      Scene<span className="text-gold">.</span>
    </Link>
  );
}
