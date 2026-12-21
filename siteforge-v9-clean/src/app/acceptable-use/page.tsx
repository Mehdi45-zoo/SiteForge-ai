import Link from "next/link";
import { LegalShell } from "@/components/legal-shell";
export const metadata={title:"Acceptable use — SiteForge AI"};
export default function AcceptableUse(){return <LegalShell title="Acceptable use." nav="/acceptable-use">
 <section className="sf-simple-card"><h2>Build responsibly</h2><p>Create websites for lawful activities and use materials you are authorized to publish. Respect the privacy, dignity, intellectual property and safety of other people.</p></section>
 <section className="sf-simple-card"><h2>Prohibited content and conduct</h2><ul><li>Fraud, fake reviews, impersonation, phishing, malware or deceptive claims.</li><li>Harassment, threats, exploitation, discriminatory conduct or unlawful content.</li><li>Publishing private information without authorization or gathering sensitive data through website inquiries.</li><li>Copyright or trademark infringement, misrepresenting stock imagery, false credentials or fabricated endorsements.</li><li>Spamming, circumventing quotas, attempting to access another account or abusing infrastructure.</li></ul></section>
 <section className="sf-simple-card"><h2>Report and review</h2><p>Visitors can flag a live SiteForge website by reason. Reports are stored for operator review, not automatically treated as proof or as authority to take down a site. Do not use this function for emergencies. Copyright or legal notices requiring a response must use the verified contact when it is configured.</p><Link className="sf-button sf-primary" href="/report">Report a website</Link></section>
 </LegalShell>;}
