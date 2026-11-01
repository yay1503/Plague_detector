import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PlagueMeter } from "@/components/PlagueMeter";

describe("PlagueMeter", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    let fakeFrameTime = 0;
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) =>
      setTimeout(() => cb(fakeFrameTime += 16), 16),
    );
    vi.stubGlobal("cancelAnimationFrame", (id: number) => clearTimeout(id));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("animates up to the preset score and shows a verdict", async () => {
    render(<PlagueMeter score={73} />);

    // Mid-animation the displayed value has not reached the score yet.
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.queryByText("73")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByText("73")).toBeInTheDocument();
    expect(screen.getByText("%")).toBeInTheDocument();
    expect(screen.getByText("infected")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Score 73 out of 100" })).toBeInTheDocument();
  });

  it("labels low scores as clean", () => {
    render(<PlagueMeter score={12} />);
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByText("clean")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
  });
});
