import { ProposalPage, RichProposalText, SectionKicker, SectionTitle } from "./primitives";

export function ExecutiveSummary({ content, companyName, pageNumber }: { content: string; companyName: string; pageNumber: number }) {
  return <ProposalPage companyName={companyName} pageNumber={pageNumber}><section id="proposal-review"><SectionKicker>04</SectionKicker><SectionTitle>Executive Summary &amp; Understanding</SectionTitle><RichProposalText content={content} /><div className="proposal-support-callout"><h3>Requirements interpretation</h3><p>The client brief and supplied BOQ have been translated into the outcomes, controls and delivery priorities described above.</p></div></section></ProposalPage>;
}
