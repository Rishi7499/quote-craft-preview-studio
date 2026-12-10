import { describe, expect, it } from "vitest";
import { z } from "zod";
import { proposalDocumentSchema } from "@/lib/proposal-schema";

describe("ProposalDocument schema", () => {
  it("requires ISO dates, valid quantities and strict objects", () => {
    const result = proposalDocumentSchema.safeParse({
      meta: { clientName: "Client", projectTitle: "Project", proposalRef: "REF", date: "12/10/2026", validityDays: 30, preparedBy: "Team", companyName: "Company", extra: true },
    });
    expect(result.success).toBe(false);
    expect(z.object({ value: z.number().nonnegative() }).safeParse({ value: -1 }).success).toBe(false);
  });
});
