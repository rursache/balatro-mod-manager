import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LegacyMultiplayerAlert from "./LegacyMultiplayerAlert.svelte";
import { multiplayerStatusStore } from "../stores/multiplayerStatus";
import { isModalOpen, resetModalStack } from "../utils/modalStack";
import { statusFixture, trackFixture } from "../test/multiplayerFixtures";

if (!("animate" in Element.prototype)) {
  Object.defineProperty(Element.prototype, "animate", {
    value: () => ({
      cancel: () => {},
      play: () => {},
      pause: () => {},
      finished: Promise.resolve(),
    }),
    writable: true,
    configurable: true,
  });
}

const legacyStatus = () =>
  statusFixture({
    active_track: "legacy",
    tracks: [
      trackFixture({
        track: "legacy",
        installed: true,
        installed_version: "0.5.7",
      }),
      trackFixture({ track: "api" }),
    ],
  });

describe("LegacyMultiplayerAlert", () => {
  beforeEach(() => {
    resetModalStack();
    multiplayerStatusStore.set(null);
  });

  afterEach(() => {
    resetModalStack();
    multiplayerStatusStore.set(null);
  });

  it("stays hidden without legacy Multiplayer", () => {
    multiplayerStatusStore.set(statusFixture());
    render(LegacyMultiplayerAlert, { onSwitch: vi.fn() });
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("starts the switch from its button", async () => {
    const onSwitch = vi.fn();
    multiplayerStatusStore.set(legacyStatus());
    render(LegacyMultiplayerAlert, { onSwitch });

    const dialog = await screen.findByRole("alertdialog");
    expect(dialog.textContent).toContain(
      "legacy Multiplayer server is offline",
    );
    await fireEvent.click(
      screen.getByRole("button", { name: /switch to multiplayer api/i }),
    );

    expect(onSwitch).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(isModalOpen()).toBe(false));
  });

  it("stays closed for the session after Later", async () => {
    multiplayerStatusStore.set(legacyStatus());
    render(LegacyMultiplayerAlert, { onSwitch: vi.fn() });

    await screen.findByRole("alertdialog");
    expect(isModalOpen()).toBe(true);
    await fireEvent.click(screen.getByRole("button", { name: "Later" }));
    await waitFor(() => expect(isModalOpen()).toBe(false));

    multiplayerStatusStore.set(legacyStatus());
    await Promise.resolve();
    expect(isModalOpen()).toBe(false);
  });
});
