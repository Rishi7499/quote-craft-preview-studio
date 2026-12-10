import { commercialTerms, signatory } from "@/lib/proposal-boilerplate";
import { ProposalPage, SectionKicker, SectionTitle } from "./primitives";

export function CommercialTerms() {
  return (
    <ProposalPage>
      <SectionKicker>06</SectionKicker>
      <SectionTitle>Commercial Terms &amp; Conditions</SectionTitle>
      <ol className="proposal-terms">
        {commercialTerms.map((term) => (
          <li key={term}>{term}</li>
        ))}
      </ol>
      <div className="proposal-signatory">
        <p className="proposal-sign-label">For {signatory.organisation}</p>
        <div className="proposal-sign-line" />
        <p className="proposal-sign-name">{signatory.name}</p>
        <p className="proposal-sign-role">{signatory.designation}</p>
      </div>
    </ProposalPage>
  );
}
