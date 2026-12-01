import { describe, expect, it } from "vitest";

import { scanDirProblem } from "../../src/client/helpers.js";

describe("scanDirProblem", () => {
  it("rejects an empty value", () => {
    expect(scanDirProblem("")).toBe("empty");
    expect(scanDirProblem("   ")).toBe("empty");
    expect(scanDirProblem(undefined)).toBe("empty");
  });

  it("accepts absolute Windows, UNC and POSIX paths", () => {
    expect(scanDirProblem("E:\\sunline\\SBG")).toBe("");
    expect(scanDirProblem("  E:\\sunline\\SBG  ")).toBe("");
    expect(scanDirProblem("c:/code/repo")).toBe("");
    expect(scanDirProblem("E:/")).toBe("");
    expect(scanDirProblem("\\\\server\\share")).toBe("");
    expect(scanDirProblem("/home/user/repo")).toBe("");
  });

  it("rejects characters Windows does not allow", () => {
    for (const value of ["E:\\a|b", "E:\\a?b", "E:\\a*b", 'E:\\a"b', "E:\\a<b", "E:\\a>b"]) {
      expect(scanDirProblem(value)).toBe("chars");
    }
  });

  it("rejects a colon that is not the drive separator", () => {
    expect(scanDirProblem("E:\\a:b")).toBe("chars");
    expect(scanDirProblem("E:\\a\\b:c")).toBe("chars");
    expect(scanDirProblem("::")).toBe("chars");
  });

  it("asks for a full path when the value is only a name", () => {
    expect(scanDirProblem("sunline")).toBe("relative");
    expect(scanDirProblem("E:sunline")).toBe("relative");
    expect(scanDirProblem("sbg-eps-ui")).toBe("relative");
  });

  it("rejects control characters", () => {
    expect(scanDirProblem("E:\\a\u0000b")).toBe("chars");
    expect(scanDirProblem("E:\\a\nb")).toBe("chars");
  });
});
