import { act, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Cloudflare's widget, standing in for window.turnstile: it remembers its options, and `execute`
// answers as the test says (a token, the checkbox first, or an error).
const fakeTurnstile = (answer = { token: "tok-1" }) => {
  const api = {
    options: null,
    render: vi.fn((el, options) => {
      api.options = options;
      return "w1";
    }),
    execute: vi.fn(() => {
      queueMicrotask(() => {
        if (answer.interactive) api.options["before-interactive-callback"]();
        if (answer.error) return api.options["error-callback"]();
        if (!answer.interactive) api.options.callback(answer.token);
      });
    }),
    reset: vi.fn(),
    remove: vi.fn(),
  };
  return api;
};

// The module with a site key or without, as the build would have it
const load = async (key) => {
  vi.resetModules();
  vi.stubEnv("VITE_TURNSTILE_SITE_KEY", key);
  return import("./HumanCheck");
};

beforeEach(() => {
  delete window.turnstile;
});
afterEach(() => {
  vi.unstubAllEnvs();
  document.documentElement.setAttribute("data-theme", "dark");
  delete window.turnstile;
  document.head.querySelectorAll("script[src*='challenges.cloudflare.com']").forEach((s) => s.remove());
});

describe("the human check", () => {
  it("is off without a site key: no headers, no chip, nothing loaded", async () => {
    const { default: HumanCheck, useHuman } = await load("");
    const { result } = renderHook(() => useHuman());
    expect(await result.current.headers()).toEqual({});
    const { container } = render(<HumanCheck human={result.current} />);
    expect(container).toBeEmptyDOMElement();
    expect(document.querySelector("script[src*='challenges.cloudflare.com']")).toBeNull();
  });

  it("gets a token as the form sends, invisibly, and says it's verified", async () => {
    const { default: HumanCheck, useHuman } = await load("site-key");
    window.turnstile = fakeTurnstile();
    const { result } = renderHook(() => useHuman());
    const { rerender } = render(<HumanCheck human={result.current} />);
    expect(screen.getByText("Protected from spam")).toBeInTheDocument();

    let headers;
    await act(async () => {
      headers = await result.current.headers();
    });
    expect(headers).toEqual({ "X-Human": "tok-1" });
    expect(window.turnstile.options).toMatchObject({ sitekey: "site-key", execution: "execute", appearance: "interaction-only" });
    rerender(<HumanCheck human={result.current} />);
    expect(screen.getByText("Verified human")).toBeInTheDocument();
    expect(document.querySelector(".human")).toHaveClass("is-verified");

    // A token is good once: the next send resets the same widget rather than making another
    await act(async () => {
      await result.current.headers();
    });
    expect(window.turnstile.render).toHaveBeenCalledTimes(1);
    expect(window.turnstile.reset).toHaveBeenCalledWith("w1");
    expect(window.turnstile.execute).toHaveBeenCalledTimes(2);
  });

  it("opens Cloudflare's checkbox only when Cloudflare asks for it", async () => {
    const { default: HumanCheck, useHuman } = await load("site-key");
    window.turnstile = fakeTurnstile({ interactive: true });
    const { result } = renderHook(() => useHuman());
    let sending;
    await act(async () => {
      sending = result.current.headers();
      await Promise.resolve();
      await Promise.resolve();
    });
    render(<HumanCheck human={result.current} />);
    expect(document.querySelector(".human")).toHaveClass("is-needed");
    expect(screen.getByText("One quick check: tick the box")).toBeInTheDocument();
    // The visitor ticks it
    await act(async () => {
      window.turnstile.options["after-interactive-callback"]();
      window.turnstile.options.callback("tok-2");
      expect(await sending).toEqual({ "X-Human": "tok-2" });
    });
  });

  it("draws Cloudflare's checkbox in the site's theme, and again when the theme changes mid-check", async () => {
    document.documentElement.setAttribute("data-theme", "light");
    const { useHuman } = await load("site-key");
    const { useTheme } = await import("../../lib/theme"); // the same module the hook reads
    window.turnstile = fakeTurnstile({ interactive: true });
    const { result: both } = renderHook(() => ({ human: useHuman(), theme: useTheme() }));
    const result = { get current() { return both.current.human; } };
    let sending;
    await act(async () => {
      sending = result.current.headers();
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(window.turnstile.options.theme).toBe("light");

    // The visitor switches to dark with the checkbox open: it's drawn again, dark, still waiting
    await act(async () => {
      both.current.theme[1]("dark");
    });
    expect(window.turnstile.remove).toHaveBeenCalledWith("w1");
    expect(window.turnstile.render).toHaveBeenCalledTimes(2);
    expect(window.turnstile.options.theme).toBe("dark");
    expect(window.turnstile.execute).toHaveBeenCalledTimes(2);
    await act(async () => {
      window.turnstile.options.callback("tok-3");
      expect(await sending).toEqual({ "X-Human": "tok-3" });
    });

    // The next send, still dark: the same checkbox, reset rather than drawn again
    window.turnstile.render.mockClear();
    await act(async () => {
      const next = result.current.headers();
      await Promise.resolve();
      await Promise.resolve();
      window.turnstile.options.callback("tok-4");
      await next;
    });
    expect(window.turnstile.render).not.toHaveBeenCalled();
    expect(window.turnstile.reset).toHaveBeenCalled();
  });

  it("an error in the check fails the send with its own message", async () => {
    const { useHuman } = await load("site-key");
    window.turnstile = fakeTurnstile({ error: true });
    const { result } = renderHook(() => useHuman());
    let caught;
    await act(async () => {
      caught = await result.current.headers().catch((e) => e);
    });
    expect(caught.human).toBe(true);
    expect(caught.message).toMatch(/didn't finish/);
    expect(result.current.state).toBe("failed");
  });

  it("a blocked script says how to fix it, and the next send tries to load it again", async () => {
    const { useHuman } = await load("site-key");
    const { result } = renderHook(() => useHuman());
    let caught;
    await act(async () => {
      const sending = result.current.headers().catch((e) => e);
      await Promise.resolve();
      const script = document.querySelector("script[src*='challenges.cloudflare.com']");
      expect(script.src).toBe("https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit");
      script.onerror();
      caught = await sending;
    });
    expect(caught.message).toMatch(/ad blocker/);
    expect(document.querySelector("script[src*='challenges.cloudflare.com']")).toBeNull();
  });

  it("a token the API refused (its 403) shows the warning; a good send lets 'Verified' fade", async () => {
    vi.useFakeTimers();
    try {
      const { useHuman } = await load("site-key");
      window.turnstile = fakeTurnstile();
      const { result } = renderHook(() => useHuman());
      await act(async () => {
        await result.current.headers();
      });
      act(() => result.current.done(Object.assign(new Error("no"), { data: { human: true } })));
      expect(result.current.state).toBe("failed");

      await act(async () => {
        await result.current.headers();
      });
      act(() => result.current.done());
      expect(result.current.state).toBe("verified");
      act(() => vi.advanceTimersByTime(2_000));
      expect(result.current.state).toBe("idle");
    } finally {
      vi.useRealTimers();
    }
  });
});
