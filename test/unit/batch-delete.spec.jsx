// @vitest-environment jsdom
import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppContext } from "../../src/client/context.jsx";
import { DataSourceCard } from "../../src/client/views/DataSourceCard.jsx";

const t = (key, fallback) => fallback || key;

afterEach(cleanup);

function app(overrides = {}) {
  return {
    settings: {
      git: [
        { _key: "k1", location: "D:/a", branch: "main", label: "A" },
        { _key: "k2", location: "D:/b", branch: "master", label: "B" },
      ],
      docs: [],
    },
    setSettings: vi.fn(),
    updateGit: vi.fn(),
    removeGit: vi.fn(),
    addGit: vi.fn(),
    updateDoc: vi.fn(),
    removeDoc: vi.fn(),
    addDoc: vi.fn(),
    showScan: false,
    scanDir: "",
    setScanDir: vi.fn(),
    scanAndAdd: vi.fn(),
    scanning: false,
    scanError: "",
    scanMessage: "",
    pickScanDirectory: vi.fn(),
    toggleScan: vi.fn(),
    testSources: vi.fn(),
    testingSources: false,
    testError: "",
    testResults: [],
    dataSourceTab: "git",
    setDataSourceTab: vi.fn(),
    groups: [],
    activeGroup: null,
    confirm: async () => true,
    t,
    ...overrides,
  };
}

function renderCard(overrides) {
  const value = app(overrides);
  render(
    <AppContext.Provider value={value}>
      <DataSourceCard />
    </AppContext.Provider>,
  );
  return value;
}

describe("bulk action dropdown", () => {
  it("opens a menu with bulk add and bulk delete", () => {
    const setBatchMenuOpen = vi.fn();
    renderCard({ batchMenuOpen: true, setBatchMenuOpen });
    expect(screen.getByRole("menuitem", { name: /批量添加/ })).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: /批量删除/ })).toBeTruthy();
  });

  it("toggles the menu from the split chevron", () => {
    const setBatchMenuOpen = vi.fn();
    renderCard({ batchMenuOpen: false, setBatchMenuOpen });
    fireEvent.click(screen.getByLabelText("更多批量操作"));
    expect(setBatchMenuOpen).toHaveBeenCalledWith(true);
  });

  it("enters selection mode from the menu", () => {
    const setGitSelectMode = vi.fn();
    const exitGitSelect = vi.fn();
    renderCard({ batchMenuOpen: true, setGitSelectMode, exitGitSelect });
    fireEvent.click(screen.getByRole("menuitem", { name: /批量删除/ }));
    expect(setGitSelectMode).toHaveBeenCalledWith(true);
  });
});

describe("scan gating", () => {
  it("disables scanning until a full path is entered", () => {
    renderCard({ gitBatchOpen: true, scanDir: "" });
    expect(screen.getByRole("button", { name: /扫描并添加/ }).disabled).toBe(true);
  });

  it("keeps scanning disabled for an illegal or partial path", () => {
    renderCard({ gitBatchOpen: true, scanDir: "sunline" });
    expect(screen.getByRole("button", { name: /扫描并添加/ }).disabled).toBe(true);
    expect(screen.getByText(/请填写完整路径/)).toBeTruthy();
    cleanup();
    renderCard({ gitBatchOpen: true, scanDir: "E:\\\\a|b" });
    expect(screen.getByRole("button", { name: /扫描并添加/ }).disabled).toBe(true);
    expect(screen.getByText(/不允许的字符/)).toBeTruthy();
  });

  it("enables scanning once a full path is present", () => {
    renderCard({ gitBatchOpen: true, scanDir: "E:\\\\sunline\\\\SBG" });
    expect(screen.getByRole("button", { name: /扫描并添加/ }).disabled).toBe(false);
  });
});

describe("selection mode", () => {
  it("shows a checkbox per repository and a selection bar", () => {
    renderCard({ gitSelectMode: true, selectedGitKeys: [] });
    expect(screen.getAllByLabelText("选择这一行")).toHaveLength(2);
    expect(screen.getByLabelText("全选")).toBeTruthy();
    expect(screen.getByText(/已选/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /删除所选/ }).disabled).toBe(true);
  });

  it("marks rows that are already selected", () => {
    renderCard({ gitSelectMode: true, selectedGitKeys: ["k2"] });
    const boxes = screen.getAllByLabelText("选择这一行");
    expect(boxes[0].checked).toBe(false);
    expect(boxes[1].checked).toBe(true);
  });

  it("passes row, select-all and delete events to the hook", () => {
    const toggleGitSelected = vi.fn();
    const selectAllGit = vi.fn();
    const removeSelectedGit = vi.fn();
    const exitGitSelect = vi.fn();
    renderCard({
      gitSelectMode: true,
      selectedGitKeys: ["k1"],
      toggleGitSelected,
      selectAllGit,
      removeSelectedGit,
      exitGitSelect,
    });
    fireEvent.click(screen.getAllByLabelText("选择这一行")[0]);
    expect(toggleGitSelected).toHaveBeenCalledWith("k1");
    fireEvent.click(screen.getByLabelText("全选"));
    expect(selectAllGit).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /删除所选/ }));
    expect(removeSelectedGit).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "取消" }));
    expect(exitGitSelect).toHaveBeenCalled();
  });

  it("treats a full selection as select-all checked", () => {
    renderCard({ gitSelectMode: true, selectedGitKeys: ["k1", "k2"] });
    expect(screen.getByLabelText("全选").checked).toBe(true);
  });

  it("keeps the header cell count aligned with the grid columns", () => {
    const { unmount } = render(
      <AppContext.Provider value={app({ gitSelectMode: false })}>
        <DataSourceCard />
      </AppContext.Provider>,
    );
    const plainHead = document.querySelector(".dsdr-repo-head");
    const plainRow = document.querySelector(".dsdr-repo-row:not(.dsdr-repo-head)");
    // Three columns: location, branch, remove.
    expect(plainHead.children).toHaveLength(3);
    expect(plainRow.children).toHaveLength(3);
    unmount();

    render(
      <AppContext.Provider value={app({ gitSelectMode: true })}>
        <DataSourceCard />
      </AppContext.Provider>,
    );
    const selectHead = document.querySelector(".dsdr-repo-head");
    const selectRow = document.querySelector(".dsdr-repo-row:not(.dsdr-repo-head)");
    // Four columns once the checkbox leads the row.
    expect(selectHead.children).toHaveLength(4);
    expect(selectRow.children).toHaveLength(4);
    expect(document.querySelector(".dsdr-table").className).toContain("is-selecting");
  });

  it("hides the filter summary while selecting", () => {
    renderCard({ gitSelectMode: true });
    expect(screen.queryByRole("button", { name: "调整" })).toBeNull();
  });
});



