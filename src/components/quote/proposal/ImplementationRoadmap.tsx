import { ProposalPage, SectionKicker, SectionTitle } from "./primitives";

function lines(content: string) {
  return content.split(/\n+/).map((line) => line.trim()).filter(Boolean);
}

export function ImplementationRoadmap({ content, support, companyName, pageNumber }: { content: string; support: string; companyName: string; pageNumber: number }) {
  const phases = (content.match(/PHASE\s*\d+[^\n]*(?:\n(?!PHASE\s*\d+)[^\n]*)*/gi) ?? content.split(/\n\s*\n/)).map((phase) => phase.trim()).filter(Boolean).slice(0, 3);
  return <ProposalPage companyName={companyName} pageNumber={pageNumber}><SectionKicker>06 / DELIVERY</SectionKicker><SectionTitle>Implementation roadmap &amp; support</SectionTitle><div className="proposal-roadmap">{phases.map((phase, index) => <div className="proposal-phase-card" key={`${phase}-${index}`}><span className="proposal-phase-index">Phase {String(index + 1).padStart(2, "0")}</span><div><small>{index === 0 ? "DISCOVER & DESIGN" : index === 1 ? "BUILD & MIGRATE" : "VALIDATE & HAND OVER"}</small><p>{phase.replace(/^PHASE\s*\d+\s*\/\s*[^—-]+(?:—|-)?\s*/i, "")}</p></div></div>)}</div><div className="proposal-support-callout"><h3>Post-deployment support</h3><p>{support}</p></div></ProposalPage>;
}
