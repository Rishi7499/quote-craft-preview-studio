import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { INITIAL_PROGRESS, ProcessingCard } from "@/components/quote/ProcessingCard";

afterEach(cleanup);

describe("quotation processing", () => {
  it("starts at the requested 78 percent", () => {
    render(<ProcessingCard pct={INITIAL_PROGRESS} status="idle" />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("78");
  });

  it("reaches 100 percent on completion", () => {
    const { rerender } = render(<ProcessingCard pct={INITIAL_PROGRESS} status="running" />);
    rerender(<ProcessingCard pct={100} status="done" />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("100");
  });
});