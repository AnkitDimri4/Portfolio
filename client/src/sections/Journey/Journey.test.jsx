import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { JOURNEY } from "../../data/profile";
import Journey from "./Journey";

// Every set of parts, in page order: a one-role job's own, or each role's in a promotion.
// A part is [its heading, its points].
const parts = JOURNEY.flatMap((item) =>
  item.highlights?.length ? [item.highlights] : (item.roles ?? []).filter((r) => r.highlights?.length).map((r) => r.highlights),
);
const folded = parts.filter((groups) => groups.length > 1);
const names = (areas) => (areas.length > 1 ? `${areas.slice(0, -1).join(", ")} and ${areas.at(-1)}` : areas[0]);

describe("the Journey section", () => {
  it("shows each first part and folds the rest under a line that names them", () => {
    const { container } = render(<Journey />);
    expect(parts.length).toBeGreaterThan(0);
    const folds = [...container.querySelectorAll("details.jitem-more")];
    expect(folds).toHaveLength(folded.length);
    folded.forEach((groups, i) => {
      const [first, ...rest] = groups.map(([area]) => area);
      const fold = folds[i];
      expect(within(fold.previousElementSibling).getByText(first, { selector: "strong" })).toBeVisible();
      expect(fold).not.toHaveAttribute("open");
      expect(fold.querySelector("summary")).toHaveTextContent(`Show ${rest.length} more: ${names(rest)}`);
      // Folded, but still in the page: every line is kept
      for (const area of rest) expect(within(fold).getByText(area, { selector: "strong" })).not.toBeVisible();
    });
  });

  it("keeps every point in the page", () => {
    render(<Journey />);
    for (const groups of parts) for (const [, points] of groups) for (const p of points) expect(screen.getAllByText(p).length).toBeGreaterThan(0);
  });

  it("opens the rest when the line is clicked, and says Show less", () => {
    const { container } = render(<Journey />);
    const fold = container.querySelector("details.jitem-more");
    const [, [, [point]]] = folded[0];
    fireEvent.click(fold.querySelector("summary"));
    expect(fold).toHaveAttribute("open");
    expect(within(fold).getByText(point)).toBeVisible();
    expect(within(fold).getByText("Show less")).toBeInTheDocument();
  });
});
