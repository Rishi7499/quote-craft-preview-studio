import { slaRows } from "@/lib/proposal-boilerplate";
import { ProposalPage, SectionKicker, SectionTitle } from "./primitives";

export function SlaMatrix() {
  return (
    <ProposalPage>
      <SectionKicker>05</SectionKicker>
      <SectionTitle>Standard SLA &amp; Support Matrix</SectionTitle>
      <p className="proposal-lead">Response and resolution clocks start when a ticket is logged with a reproducible description. Business hours are 09:30–18:30 IST, Monday to Friday, excluding public holidays.</p>
      <table className="proposal-table">
        <thead>
          <tr>
            <th>Priority</th>
            <th>Response</th>
            <th>Resolution target</th>
            <th>Coverage</th>
          </tr>
        </thead>
        <tbody>
          {slaRows.map((row) => (
            <tr key={row.priority}>
              <td>{row.priority}</td>
              <td>{row.response}</td>
              <td>{row.resolution}</td>
              <td>{row.coverage}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ProposalPage>
  );
}
