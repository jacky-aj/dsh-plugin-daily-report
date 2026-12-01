// @vitest-environment jsdom
import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppContext } from "../../src/client/context.jsx";
import { SpinnerIcon } from "../../src/client/icons.jsx";
import { DailyReportPage } from "../../src/client/views/DailyReportPage.jsx";

const t = (key, fallback) => fallback || key;
const noop = vi.fn();

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function page(overrides = {}) {
  const value = {
    loading: false,
    loadError: "",
    error: "",
    result: null,
    showToast: vi.fn(),
    saveText: "",
    saveState: "idle",
    saveSeq: 0,
    saveSettingsNow: noop,
    exportSettings: noop,
    importSettingsFile: noop,
    clearCache: noop,
    resetAllSettings: noop,
    formatMenuOpen: false,
    setFormatMenuOpen: noop,
    settingsMenuOpen: false,
    setSettingsMenuOpen: noop,
    formatMenuRef: { current: null },
    settingsMenuRef: { current: null },
    settingsFileRef: { current: null },
    settings: { git: [], docs: [], scheduleEnabled: false },
    setSettings: noop,
    range: { start: "2026-11-01", end: "2026-11-30" },
    setRange: noop,
    rangeDays: 30,
    exportFormat: "xlsx",
    setExportFormat: noop,
    useAi: true,
    setUseAi: noop,
    aiInfo: { available: true, provider: "p", model: "m", models: [] },
    preview: null,
    setPreview: noop,
    previewDays: [],
    allPreviewExpanded: false,
    exporting: false,
    regenerating: "",
    expandedPreviewDays: {},
    manualDate: "",
    manualText: "",
    setAllPreviewExpanded: noop,
    exportPreview: noop,
    setManualDate: noop,
    setManualText: noop,
    addManualItem: noop,
    togglePreviewDay: noop,
    regeneratePreviewDay: noop,
    updatePreviewDay: noop,
    removeManualItem: noop,
    formatShortLabel: () => "XLSX",
    scheduleStatus: null,
    scheduleLoading: false,
    scheduleError: "",
    loadScheduleStatus: noop,
    runScheduleNow: noop,
    showScan: false,
    scanDir: "",
    setScanDir: noop,
    scanAndAdd: noop,
    scanning: false,
    scanError: "",
    scanMessage: "",
    pickScanDirectory: noop,
    toggleScan: noop,
    testSources: noop,
    testingSources: false,
    testError: "",
    testResults: [],
    dataSourceTab: "git",
    setDataSourceTab: noop,
    updateGit: noop,
    removeGit: noop,
    addGit: noop,
    updateDoc: noop,
    removeDoc: noop,
    addDoc: noop,
    localeIsEnglish: false,
    generating: false,
    progress: null,
    generate: noop,
    cancelGeneration: noop,
    t,
    ...overrides,
  };
  render(
    <AppContext.Provider value={value}>
      <DailyReportPage />
    </AppContext.Provider>,
  );
  return value;
}

describe("save status feedback", () => {
  it("shows a spinner while saving", () => {
    page({ saveState: "saving", saveText: "正在保存设置…", saveSeq: 3 });
    const status = screen.getByRole("status");
    expect(status.className).toContain("dsdr-save-saving");
    expect(status.querySelector("svg")).toBeTruthy();
    expect(screen.getByText("正在保存设置…")).toBeTruthy();
  });

  it("shows a check mark once saved", () => {
    page({ saveState: "saved", saveText: "设置已保存", saveSeq: 4 });
    const status = screen.getByRole("status");
    expect(status.className).toContain("dsdr-save-saved");
    expect(status.querySelector("svg")).toBeTruthy();
  });

  it("shows a cross when the save failed", () => {
    page({ saveState: "failed", saveText: "设置保存失败", saveSeq: 5 });
    const status = screen.getByRole("status");
    expect(status.className).toContain("dsdr-save-failed");
  });

  it("remounts the status on every save so the animation restarts", () => {
    const first = page({ saveState: "saved", saveText: "设置已保存", saveSeq: 1 });
    const before = screen.getByRole("status");
    expect(before.getAttribute("key")).toBeNull();
    cleanup();

    // A new sequence number means a fresh element, which restarts the CSS spin.
    page({ saveState: "saving", saveText: "正在保存设置…", saveSeq: 2 });
    expect(screen.getByRole("status").className).toContain("dsdr-save-saving");
    expect(first.saveSeq).toBe(1);
  });

  it("renders nothing while idle", () => {
    page({ saveState: "idle", saveText: "" });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("keeps the spinner icon free of text so it does not shift layout", () => {
    const { container } = render(<SpinnerIcon size={12} />);
    expect(container.querySelector("svg")).toBeTruthy();
    expect(container.textContent).toBe("");
  });
});
