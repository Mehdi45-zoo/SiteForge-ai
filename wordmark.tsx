import Link from "next/link";

export function Wordmark({ className = "" }: { className?: string }) {
  return <Link href="/" className={`sf-wordmark ${className}`} aria-label="SiteForge home">siteforge<span>.</span></Link>;
}
