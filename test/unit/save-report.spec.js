// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import { saveReportFile, triggerDownload } from "../../src/client/helpers.js";

afterEach(() => {
  delete window.showSaveFilePicker;
  vi.restoreAllMocks();
});

describe("saveReportFile", () => {
  it("writes the file and reports only after the user picks a location", async () => {
    const write = vi.fn();
    const close = vi.fn();
    const handle = {
      createWritable: async () => ({ write, close }),
    };
    const picker = vi.fn(async () => handle);
    window.showSaveFilePicker = picker;
    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      blob: async () => new Blob(["data"]),
    }));

    const outcome = await saveReportFile("/daily-report/job/export", "a.xlsx");

    expect(picker).toHaveBeenCalledWith({ suggestedName: "a.xlsx" });
    expect(write).toHaveBeenCalled();
    // close() is the point where the bytes are actually on disk.
    expect(close).toHaveBeenCalled();
    expect(outcome).toBe("saved");
  });

  it("reports nothing when the user cancels the dialog", async () => {
    const abort = new Error("cancelled");
    abort.name = "AbortError";
    window.showSaveFilePicker = vi.fn(async () => {
      throw abort;
    });
    globalThis.fetch = vi.fn();

    expect(await saveReportFile("/u", "a.xlsx")).toBe("cancelled");
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("falls back to a plain download when the picker is unavailable", async () => {
    globalThis.fetch = vi.fn();
    const click = vi.fn();
    const createElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tag) => {
      const element = createElement(tag);
      if (tag === "a") element.click = click;
      return element;
    });

    expect(await saveReportFile("/u", "a.xlsx")).toBe("started");
    expect(click).toHaveBeenCalled();
  });

  it("falls back to a plain download when the picker throws for another reason", async () => {
    window.showSaveFilePicker = vi.fn(async () => {
      throw new Error("not allowed");
    });
    const click = vi.fn();
    const createElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tag) => {
      const element = createElement(tag);
      if (tag === "a") element.click = click;
      return element;
    });

    expect(await saveReportFile("/u", "a.xlsx")).toBe("started");
    expect(click).toHaveBeenCalled();
  });

  it("surfaces a failed transfer instead of reporting success", async () => {
    window.showSaveFilePicker = vi.fn(async () => ({
      createWritable: async () => ({ write: vi.fn(), close: vi.fn() }),
    }));
    globalThis.fetch = vi.fn(async () => ({ ok: false }));

    await expect(saveReportFile("/u", "a.xlsx")).rejects.toThrow("download-failed");
  });

  it("still exposes the raw anchor helper used by the fallback", () => {
    expect(typeof triggerDownload).toBe("function");
  });
});
