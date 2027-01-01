import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeAll, afterAll, expect, test } from "vitest";
import { RECOMMENDATION } from "../../data/profile";
import Certificates from "./Certificates";

// jsdom has no dialogs
const { showModal, close } = HTMLDialogElement.prototype;
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function show() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function shut() {
    this.open = false;
  };
});
afterAll(() => Object.assign(HTMLDialogElement.prototype, { showModal, close }));

test("the letter's words stand beside the letter, and both open it", () => {
  const { container } = render(<Certificates />);
  // Who said it is the caption of what was said: a browser only takes it as one right under its figure
  const letter = container.querySelector("figure:has(> figcaption) > blockquote");
  expect(letter).toHaveTextContent(RECOMMENDATION.quote);
  expect(letter.parentElement.querySelector("figcaption")).toHaveTextContent(RECOMMENDATION.name);
  const viewer = container.querySelector("dialog.lightbox");
  const opened = () => within(viewer).getByRole("img", { hidden: true }).getAttribute("alt");
  fireEvent.click(screen.getByRole("button", { name: "Read the full letter" }));
  expect(viewer.open).toBe(true);
  expect(opened()).toBe("Letter of Recommendation certificate — Tutedude");
  fireEvent.click(within(viewer).getByRole("button", { name: "Close" }));
  expect(viewer.open).toBe(false);
  // The picture too, for the mouse; the button beside it is what's read out
  const page = container.querySelector(".letter-page");
  expect(page).toHaveAttribute("aria-hidden", "true");
  fireEvent.click(page);
  expect(viewer.open).toBe(true);
  expect(opened()).toBe("Letter of Recommendation certificate — Tutedude");
});
