import type { EnterpriseTemplate } from "@/lib/enterprise-template";
import { displayDate } from "@/lib/proposal-assemble";
import type { ProposalDocument } from "@/lib/proposal-schema";
import { BoqCommercials } from "./BoqCommercials";
import { CoverPage } from "./CoverPage";
import { ExecutiveSummary } from "./ExecutiveSummary";
import { ImplementationRoadmap } from "./ImplementationRoadmap";
import { ProposalPage, SectionKicker, SectionTitle } from "./primitives";
import { TemplateCompanyProfile, TemplateSla, TemplateTerms } from "./TemplateSections";
import { TechnicalSolution } from "./TechnicalSolution";
import { TableOfContents } from "./TableOfContents";

function text(value: string, lists: string[] = []) { return [value, ...lists.map((item) => `- ${item}`)].join("\n\n"); }

export function EnterpriseProposal({ document, template }: { document: ProposalDocument; template: EnterpriseTemplate }) {
  const meta = { ...document.meta, date: displayDate(document.meta.date) };
  const roadmap = document.implementationRoadmap.map((phase) => `${phase.phase} â€” ${phase.duration}\n${phase.activities.map((activity) => `- ${activity}`).join("\n")}\nDeliverable: ${phase.deliverables}`).join("\n\n");
  const sla = `${document.sla.supportHours}\n\nAvailability: ${document.sla.serviceAvailability}`;
  return <article className="proposal-document" aria-label="Enterprise multi-page proposal"><CoverPage meta={meta} /><TableOfContents companyName={meta.companyName} /><TemplateCompanyProfile content={template.companyOverview} companyName={meta.companyName} pageNumber={3} /><ExecutiveSummary content={text(document.executiveSummary.projectOverview, [...document.executiveSummary.businessObjectives, ...document.executiveSummary.expectedOutcomes])} companyName={meta.companyName} pageNumber={4} /><TechnicalSolution content={text(`${document.technicalSolution.networkArchitecture}\n\n${document.technicalSolution.securityDesign}\n\n${document.technicalSolution.integrationPlan}`, document.technicalSolution.hardwareDetails.map((item) => `${item.description} Ã— ${item.quantity}: ${item.role}`))} companyName={meta.companyName} pageNumber={5} /><ImplementationRoadmap content={roadmap} support={document.sla.supportHours} companyName={meta.companyName} pageNumber={6} /><BoqCommercials commercials={document.commercials} companyName={meta.companyName} pageNumber={7} /><TemplateSla content={sla} sla={document.sla} companyName={meta.companyName} pageNumber={8} /><TemplateTerms content={text(template.terms, document.exclusions)} assumptions={document.assumptions} risks={document.risks} preparedBy={meta.preparedBy} companyName={meta.companyName} pageNumber={9} /></article>;
}

export function ProposalEmptyState() {
  return <ProposalPage><SectionKicker>Enterprise</SectionKicker><SectionTitle>Ready to build your proposal</SectionTitle><p className="proposal-lead">Enter the project details, upload the BOQ and generate one validated proposal document.</p></ProposalPage>;
}

