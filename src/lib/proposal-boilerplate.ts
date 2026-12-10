export type ProposalMeta = {
  companyName: string;
  clientName: string;
  projectTitle: string;
  proposalRef: string;
  date: string;
  preparedBy: string;
};

export const defaultProposalMeta: ProposalMeta = {
  companyName: "KG Technosystems LLP",
  clientName: "",
  projectTitle: "",
  proposalRef: "",
  date: "",
  preparedBy: "",
};

export const tocEntries = [
  { section: "01", title: "Cover", page: "01" },
  { section: "02", title: "Table of Contents", page: "02" },
  { section: "03", title: "Company Profile & Core Capabilities", page: "03" },
  { section: "04", title: "OEM Partnerships & Certifications", page: "04" },
  { section: "05", title: "Standard SLA & Support Matrix", page: "05" },
  { section: "06", title: "Commercial Terms & Conditions", page: "06" },
] as const;

export const capabilities = [
  {
    title: "IT Infrastructure",
    body: "Design, supply and commissioning of servers, storage, virtualisation and data-centre environments sized for enterprise uptime.",
  },
  {
    title: "Enterprise Networking",
    body: "Campus and branch networks, switching, wireless and secure WAN, engineered for performance, segmentation and manageability.",
  },
  {
    title: "Surveillance & Biometrics",
    body: "IP video, access control and biometric identity systems integrated with existing security operations.",
  },
  {
    title: "Managed IT Services",
    body: "Ongoing monitoring, patching, backup and helpdesk under a named service owner and published response targets.",
  },
] as const;

export const partnerships = [
  { oem: "Apple", scope: "Authorised reseller â€” Mac, iPad and enterprise device programmes" },
  { oem: "Fortinet", scope: "Secure networking, firewall and SD-WAN solutions" },
  { oem: "AWS", scope: "Cloud infrastructure, migration and managed operations" },
  { oem: "Dell Technologies", scope: "Servers, clients and data-centre hardware" },
] as const;

export const certifications = [
  "ISO-aligned information security practices",
  "OEM-certified implementation engineers",
  "GST-registered LLP Â· India",
] as const;

export const slaRows = [
  { priority: "P1 â€” Critical", response: "30 minutes", resolution: "4 business hours", coverage: "24 Ã— 7" },
  { priority: "P2 â€” High", response: "2 hours", resolution: "8 business hours", coverage: "24 Ã— 7" },
  { priority: "P3 â€” Medium", response: "4 business hours", resolution: "2 business days", coverage: "Business hours" },
  { priority: "P4 â€” Low", response: "1 business day", resolution: "5 business days", coverage: "Business hours" },
] as const;

export const commercialTerms = [
  "Prices are in Indian Rupees (INR) and exclusive of GST at 18% unless a line item states otherwise.",
  "This proposal is valid for thirty (30) days from the date on the cover, unless withdrawn in writing.",
  "Delivery timelines begin after written acceptance and receipt of the agreed advance.",
  "Title in goods passes on full payment. Risk passes on delivery to the site named in the order.",
  "OEM warranties apply as published by the manufacturer. KG Technosystems LLP warrants workmanship for ninety (90) days from commissioning.",
  "Either party may terminate for material breach not cured within fifteen (15) days of written notice.",
  "Liability is limited to the fees paid under the accepted order, excluding fraud and wilful misconduct.",
  "These terms are governed by the laws of India. Courts at the company's registered place have exclusive jurisdiction.",
] as const;

export const signatory = {
  name: "Authorised Signatory",
  designation: "Partner",
  organisation: "KG Technosystems LLP",
} as const;

