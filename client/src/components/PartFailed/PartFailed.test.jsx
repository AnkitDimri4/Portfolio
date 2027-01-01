// Something no test foresaw breaks while a page is being drawn. React's own answer is to take the whole page away and
// leave it blank: here a note takes the broken part's place, and the rest stays.
import { readFileSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../App";
import { page } from "../../lib/reload";
import PartFailed, { BROKE } from "./PartFailed";

let broken = null;
vi.mock("../../sections/Journey/Journey", async (load) => {
  const { default: Journey } = await load();
  return {
    default: () => {
      if (broken) throw broken;
      return <Journey />;
    },
  };
});

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {})); // React says what broke, as it should
afterEach(() => {
  broken = null;
  vi.restoreAllMocks();
});

describe("when a part of the home page breaks", () => {
  it("only that part goes, and a note in its place loads the page again there", () => {
    broken = new Error("a year nobody thought of");
    vi.spyOn(page, "reload").mockImplementation(() => {});
    const { container } = render(<App />);
    expect(screen.getByRole("alert")).toHaveTextContent(`This part of the page stopped working. ${BROKE}`);
    expect(container.querySelector("#journey")).toBeNull();
    for (const id of ["home", "about", "work", "stack", "certificates", "contact"]) expect(container.querySelector(`#${id}`), id).not.toBeNull();
    expect(container.querySelector("footer.footer")).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Load the page again" }));
    expect(page.reload).toHaveBeenCalledOnce();
    expect(window.location.hash).toBe("#journey");
    window.history.replaceState(null, "", "/");
  });

  it("nothing shows of all this while it works", () => {
    const { container } = render(<App />);
    expect(container.querySelector("#journey")).not.toBeNull();
    expect(container.querySelector(".part-failed")).toBeNull();
  });
});

it("a page of its own says so, and offers the way back to the portfolio", () => {
  const Broken = () => {
    throw new Error("no");
  };
  render(
    <PartFailed place="page" what="This page stopped working." why={BROKE}>
      <Broken />
    </PartFailed>
  );
  expect(screen.getByRole("main")).toHaveTextContent("This page stopped working.");
  expect(screen.getByRole("link", { name: "Go to the portfolio" })).toHaveAttribute("href", "/");
});

it.each(["builder/main.jsx", "builder/account/main.jsx", "builder/admin/main.jsx", "english/main.jsx"])("%s stands behind it", (file) => {
  const code = readFileSync(`${import.meta.dirname}/../../${file}`, "utf8");
  expect(code).toMatch(/<StrictMode>\s*<PartFailed place="page"[^>]*>\s*<\w+ \/>\s*<\/PartFailed>\s*<\/StrictMode>/);
});
