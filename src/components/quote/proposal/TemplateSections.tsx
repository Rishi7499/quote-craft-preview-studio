import { ProposalPage, SectionKicker, SectionTitle } from "./primitives";

export function TemplateCompanyProfile({ content, companyName, pageNumber }: { content: string; companyName: string; pageNumber: number }) {
  const cards = [["01", "Delivery capability", "Design, supply, integration and commissioning under one accountable team."], ["02", "Managed operations", "Monitoring, patching, backup and helpdesk with named ownership."], ["03", "Enterprise security", "Segmentation, access governance and evidence-led change control."], ["04", "Customer outcomes", "Documented, supportable environments aligned to business priorities."]];
  return <ProposalPage companyName={companyName} pageNumber={pageNumber}><SectionKicker>03 / COMPANY PROFILE</SectionKicker><SectionTitle>Core capabilities built for operational confidence</SectionTitle><p className="proposal-lead">{content}</p><div className="proposal-capabilities">{cards.map(([number, title, body]) => <div className="proposal-capability-card" key={title}><span className="proposal-capability-index">{number}</span><h3>{title}</h3><p>{body}</p></div>)}</div></ProposalPage>;
}

import type { ProposalDocument } from "@/lib/proposal-schema";

export function TemplateSla({ content, sla, companyName, pageNumber }: { content: string; sla: ProposalDocument["sla"]; companyName: string; pageNumber: number }) {
  return <ProposalPage companyName={companyName} pageNumber={pageNumber}><section id="proposal-sla"><SectionKicker>08</SectionKicker><SectionTitle>SLA Matrix &amp; Support Commitments</SectionTitle><p className="proposal-lead">{content}</p><table className="proposal-table"><thead><tr><th>Priority</th><th>Response</th><th>Resolution target</th></tr></thead><tbody>{sla.responseTimes.map((row) => <tr key={row.priority}><td>{row.priority}</td><td>{row.response}</td><td>{row.resolution}</td></tr>)}</tbody></table><h3 className="proposal-subhead">Escalation matrix</h3><ul className="proposal-list">{sla.escalationMatrix.map((row) => <li key={row.level}>{row.level} — {row.owner}: {row.trigger}</li>)}</ul></section></ProposalPage>;
}

export function TemplateTerms({ content, assumptions, risks, preparedBy, companyName, pageNumber }: { content: string; assumptions: string[]; risks: string[]; preparedBy: string; companyName: string; pageNumber: number }) {
  const terms = content.split(/\n+/).map((term) => term.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim()).filter(Boolean);
  return <ProposalPage companyName={companyName} pageNumber={pageNumber}><section id="proposal-assumptions"><SectionKicker>09</SectionKicker><SectionTitle>Terms, assumptions &amp; sign-off</SectionTitle><ol className="proposal-terms">{terms.map((term, index) => <li key={`${term}-${index}`}>{term}</li>)}</ol><h3 className="proposal-subhead">Assumptions requiring verification</h3><ul className="proposal-list">{assumptions.map((item) => <li key={item}>{item}</li>)}</ul><h3 id="proposal-risks" className="proposal-subhead">Risks</h3><ul className="proposal-list">{risks.map((item) => <li key={item}>{item}</li>)}</ul><div className="proposal-signatory"><p className="proposal-sign-label">For {preparedBy}</p><div className="proposal-sign-line" /><p className="proposal-sign-name">Authorised Signatory</p><p className="proposal-sign-role">Acceptance signature and date</p></div></section></ProposalPage>;
}
