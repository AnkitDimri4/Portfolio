import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import Ask from "./Ask";

const reply = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
let says, fetchMock;
beforeEach(() => {
  fetchMock = vi.fn(async () => says());
  globalThis.fetch = fetchMock;
});
afterEach(() => {
  globalThis.fetch = () => new Promise(() => {});
});
const asked = () => fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/agent/ask")).map(([, init]) => JSON.parse(init.body));
const type = (words) => {
  fireEvent.change(screen.getByLabelText("Your question about my work"), { target: { value: words } });
  fireEvent.submit(screen.getByLabelText("Your question about my work").closest("form"));
};

const LINE = { from: "FileSure", text: "Mobile app: Launched the iOS app on the App Store on 3 Aug 2026." };

test("asks the agent, and shows its sentence with the lines of my resume it's from", async () => {
  says = () => reply({ success: true, reply: { answer: "Yes. He launched FileSure's iOS app.", lines: [LINE] } });
  render(<Ask />);
  type("  Has he shipped an app?  ");
  expect(await screen.findByText("Yes. He launched FileSure's iOS app.")).toBeInTheDocument();
  expect(screen.getByText("From my resume")).toBeInTheDocument();
  expect(screen.getByText(LINE.text, { exact: false })).toHaveTextContent(`FileSure ${LINE.text}`);
  expect(screen.getByText("Has he shipped an app?")).toBeInTheDocument();
  expect(asked()).toEqual([{ question: "Has he shipped an app?" }]);
  expect(screen.getByLabelText("Your question about my work")).toHaveValue("");
});

test("without a sentence that held up, the lines stand alone", async () => {
  says = () => reply({ success: true, reply: { answer: "", lines: [LINE] } });
  render(<Ask />);
  type("Has he shipped an app?");
  expect(await screen.findByText("Here's what my resume says")).toBeInTheDocument();
  expect(screen.getByText(LINE.text, { exact: false })).toBeInTheDocument();
});

test("when my resume doesn't say, it says so and offers me instead", async () => {
  says = () => reply({ success: true, reply: null });
  render(<Ask />);
  fireEvent.click(screen.getByRole("button", { name: "Has he built AI agents?" }));
  expect(await screen.findByText(/My resume doesn't say/)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Write to me/ })).toHaveAttribute("href", "#contact");
});

test("keeps the last three answers, newest first; an error keeps the question to try again", async () => {
  render(<Ask />);
  for (const n of [1, 2, 3, 4]) {
    says = () => reply({ success: true, reply: { answer: `Answer ${n}.`, lines: [LINE] } });
    type(`Question ${n}`);
    await screen.findByText(`Answer ${n}.`);
  }
  expect(screen.getAllByText(/^Answer/).map((el) => el.textContent)).toEqual(["Answer 4.", "Answer 3.", "Answer 2."]);

  says = () => reply({ success: false, message: "The AI is busy right now. Please try again in a minute." }, 503);
  type("One more");
  await waitFor(() => expect(screen.getByText(/The AI is busy/)).toBeInTheDocument());
  expect(screen.getByLabelText("Your question about my work")).toHaveValue("One more");
});
