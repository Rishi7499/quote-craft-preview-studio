import type { ReactNode } from "react";

export function ProposalPage({ children, cover = false, companyName = "KG Technosystems LLP", pageNumber }: { children: ReactNode; cover?: boolean; companyName?: string; pageNumber?: number }) { const page = pageNumber ? `${String(pageNumber).padStart(2, "0")} / 09` : ""; return <section className={`proposal-page${cover ? " proposal-cover" : ""}`}><div className="proposal-print-header"><span>{companyName} / ENTERPRISE SYSTEMS</span><span>CONFIDENTIAL PROPOSAL</span></div>{children}<div className="proposal-print-footer"><span>Prepared with QuoteAI Enterprise Proposal Studio</span><span className="proposal-page-number">{page}</span></div></section>; }
export function SectionKicker({ children }: { children: ReactNode }) { return <p className="proposal-kicker">{children}</p>; }
export function SectionTitle({ children }: { children: ReactNode }) { return <h2 className="proposal-title">{children}</h2>; }
export function ProposalMark({ companyName = "KG Technosystems LLP" }: { companyName?: string }) { return <div className="proposal-mark"><div className="proposal-mark-word">{companyName}<span>.</span></div><span>ENTERPRISE SYSTEMS INTEGRATOR</span></div>; }
export function RichProposalText({ content }: { content: string }) { return <div className="proposal-rich-text">{content.split(/\n+/).map((line, index) => line.trim() ? <p key={`${line}-${index}`} className={/^[-•*]/.test(line.trim()) ? "proposal-bullet" : undefined}>{line.replace(/^[-•*]\s*/, "")}</p> : null)}</div>; }

