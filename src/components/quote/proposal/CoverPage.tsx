import type { ProposalMeta } from "@/lib/proposal-boilerplate";
import { ProposalMark, ProposalPage } from "./primitives";

export function CoverPage({ meta }: { meta: ProposalMeta }) {
  return <ProposalPage cover companyName={meta.companyName} pageNumber={1}><header className="proposal-cover-top"><ProposalMark companyName={meta.companyName} /><p className="proposal-confidential">Commercial in Confidence</p></header><div className="proposal-cover-accent" /><div className="proposal-cover-body"><p className="proposal-cover-eyebrow">EXECUTIVE IT / SECURITY PROPOSAL</p><h1 className="proposal-cover-title">{meta.projectTitle}</h1><p className="proposal-cover-client">A resilient, secure and operationally ready technology programme prepared for <strong>{meta.clientName}</strong>.</p></div><div className="proposal-cover-client-block"><span>Prepared for</span><strong>{meta.clientName}</strong><small>Enterprise stakeholder review</small></div><dl className="proposal-meta"><div><dt>Proposal Ref No</dt><dd>{meta.proposalRef}</dd></div><div><dt>Date</dt><dd>{meta.date}</dd></div><div><dt>Prepared By</dt><dd>{meta.preparedBy}</dd></div></dl></ProposalPage>;
}
