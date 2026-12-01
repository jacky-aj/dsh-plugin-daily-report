// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppContext } from "../../src/client/context.jsx";
import { DataSourceCard } from "../../src/client/views/DataSourceCard.jsx";

const t = (key, fallback) => fallback || key;

afterEach(cleanup);

// The stylesheet is injected into the client bundle as raw text, so it can be
// checked here directly. Split buttons have regressed twice: the halves must
// read as a single pill, with only the outer corners rounded.
describe("split button styles", () => {
  const css = fs.readFileSync(path.resolve("src/client/styles.css"), "utf8");

  const rule = (selector) => {
    const at = css.indexOf(selector + " {");
    if (at < 0) return null;
    return css.slice(at, css.indexOf("}", at) + 1);
  };

  it("squares off the inner corners of both halves", () => {
    expect(rule(".dsdr-split > .dsdr-btn")).toContain("border-radius: 0;");
    expect(rule(".dsdr-split > .dsdr-btn:first-child")).toContain(
      "border-radius: 8px 0 0 8px;",
    );
    expect(rule(".dsdr-split > .dsdr-split-toggle")).toContain(
      "border-radius: 0 8px 8px 0;",
    );
  });

  it("collapses the shared edge so no seam shows", () => {
    expect(rule(".dsdr-split > .dsdr-split-toggle")).toContain("margin-left: -1px;");
  });

  it("keeps the 38px height only on the hero save split", () => {
    const generic = rule(".dsdr-split > .dsdr-split-toggle");
    expect(generic).not.toContain("min-height");
    expect(rule(".dsdr-save-split .dsdr-split-toggle")).toContain("min-height: 38px;");
  });
});

describe("split button markup", () => {
  it("puts exactly one toggle after one filled half", () => {
    render(
      <AppContext.Provider
        value={{
          settings: { git: [], docs: [] },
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
        }}
      >
        <DataSourceCard />
      </AppContext.Provider>,
    );

    const split = document.querySelector(".dsdr-split");
    expect(split).toBeTruthy();
    expect(split.children).toHaveLength(2);
    expect(split.children[0].classList.contains("dsdr-btn")).toBe(true);
    expect(split.children[1].classList.contains("dsdr-split-toggle")).toBe(true);
  });
});
