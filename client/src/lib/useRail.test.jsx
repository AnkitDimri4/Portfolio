// The rails' mouse drag (useRail.js): a drag's own click doesn't open the card under it, and nothing after it is swallowed.
import { fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { expect, it, vi } from "vitest";
import useRail from "./useRail";

function Rail({ onOpen }) {
  const rail = useRef(null);
  const thumb = useRef(null);
  useRail(rail, thumb, 1);
  return (
    <>
      <div ref={rail}>
        <button onClick={onOpen}>Card</button>
      </div>
      <div ref={thumb} />
    </>
  );
}

it("measures its rail when the browser has laid it out, never while the page is waking", () => {
  let report;
  vi.stubGlobal("ResizeObserver", class { constructor(callback) { report = callback; } observe() {} disconnect() {} });
  vi.stubGlobal("requestAnimationFrame", (callback) => (callback(0), 1));
  const width = vi.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(1000);
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(250);
  const { container } = render(<Rail />);
  expect(width).not.toHaveBeenCalled();
  report();
  expect(container.lastChild).toHaveStyle({ width: "25%" });
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const press = (type, target, x) => fireEvent(target, Object.assign(new MouseEvent(type, { bubbles: true, clientX: x, button: 0 }), { pointerType: "mouse" }));
const drag = (card) => {
  press("pointerdown", card, 100);
  press("pointermove", window, 40);
  press("pointerup", window, 40);
};
const later = () => new Promise((r) => setTimeout(r, 5));

it("a drag's own click doesn't open the card; the next one does, even when the drag was let go outside the rail", async () => {
  const onOpen = vi.fn();
  render(<Rail onOpen={onOpen} />);
  const card = screen.getByRole("button", { name: "Card" });
  drag(card);
  fireEvent.click(card); // the click the browser sends as the drag ends
  expect(onOpen).not.toHaveBeenCalled();
  await later();
  fireEvent.click(card);
  expect(onOpen).toHaveBeenCalledTimes(1);

  drag(card); // let go outside: no click comes
  await later();
  fireEvent.click(card); // Enter, from the keyboard: a click with no press before it
  expect(onOpen).toHaveBeenCalledTimes(2);
});
