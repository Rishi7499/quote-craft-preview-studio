import { capabilities } from "@/lib/proposal-boilerplate";
import { ProposalPage, SectionKicker, SectionTitle } from "./primitives";

export function CompanyProfile() {
  return (
    <ProposalPage>
      <SectionKicker>03</SectionKicker>
      <SectionTitle>Company Profile &amp; Core Capabilities</SectionTitle>
      <p className="proposal-lead">
        KG Technosystems LLP designs, supplies and supports enterprise technology for organisations that need infrastructure they can run, not a stack they have to guess at.
      </p>
      <ul className="proposal-capabilities">
        {capabilities.map((item) => (
          <li key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </li>
        ))}
      </ul>
    </ProposalPage>
  );
}
