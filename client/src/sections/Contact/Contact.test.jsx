// The contact form when it can't send: words a visitor can act on, never the browser's own.
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import Contact from "./Contact";

afterEach(() => {
  globalThis.fetch = () => new Promise(() => {});
});
const send = () => {
  fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Jane Doe" } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "jane@example.com" } });
  fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Hello" } });
  fireEvent.click(screen.getByRole("button", { name: /Send message/ }));
};

it("without a connection, says the message hasn't gone and what to do, and keeps it", async () => {
  globalThis.fetch = async () => {
    throw new TypeError("Failed to fetch");
  };
  render(<Contact />);
  send();
  expect(await screen.findByText(/^Couldn't reach the server, so your message hasn't gone\./)).toBeInTheDocument();
  expect(screen.queryByText(/Failed to fetch/)).toBeNull();
  expect(screen.getByLabelText("Message")).toHaveValue("Hello");
});

it("the API's own reason shows as it is", async () => {
  globalThis.fetch = async () => ({ ok: false, status: 400, json: async () => ({ success: false, message: "Please enter a valid email address" }) });
  render(<Contact />);
  send();
  expect(await screen.findByText("Please enter a valid email address")).toBeInTheDocument();
});
