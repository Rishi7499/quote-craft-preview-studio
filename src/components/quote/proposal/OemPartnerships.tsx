import { certifications, partnerships } from "@/lib/proposal-boilerplate";
import { ProposalPage, SectionKicker, SectionTitle } from "./primitives";

export function OemPartnerships() {
  return (
    <ProposalPage>
      <SectionKicker>04</SectionKicker>
      <SectionTitle>OEM Partnerships &amp; Certifications</SectionTitle>
      <table className="proposal-table">
        <thead>
          <tr>
            <th>Partner</th>
            <th>Scope</th>
          </tr>
        </thead>
        <tbody>
          {partnerships.map((row) => (
            <tr key={row.oem}>
              <td>{row.oem}</td>
              <td>{row.scope}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3 className="proposal-subhead">Certifications</h3>
      <ul className="proposal-list">
        {certifications.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </ProposalPage>
  );
}
