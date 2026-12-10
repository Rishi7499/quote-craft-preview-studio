import { ProposalPage, SectionKicker, SectionTitle } from "./primitives";

const enterpriseToc = [
  { section: "01", title: "Cover", page: "01" }, { section: "02", title: "Table of Contents", page: "02" },
  { section: "03", title: "Company Profile & Core Capabilities", page: "03" }, { section: "04", title: "Executive Summary & Understanding", page: "04" },
  { section: "05", title: "Proposed Technical Solution", page: "05" }, { section: "06", title: "Implementation Roadmap & Support", page: "06" },
  { section: "07", title: "Commercial Proposal & Bill of Materials", page: "07" }, { section: "08", title: "SLA Matrix & Support Commitments", page: "08" },
  { section: "09", title: "Terms & Conditions / Sign-off", page: "09" },
] as const;

export function TableOfContents({ companyName }: { companyName: string }) {
  return <ProposalPage companyName={companyName} pageNumber={2}><SectionKicker>02</SectionKicker><SectionTitle>Table of Contents</SectionTitle><ol className="proposal-toc">{enterpriseToc.map((entry) => <li key={entry.section}><span className="proposal-toc-no">{entry.section}</span><span className="proposal-toc-title">{entry.title}</span><span className="proposal-toc-dots" aria-hidden="true" /><span className="proposal-toc-page">{entry.page}</span></li>)}</ol></ProposalPage>;
}
