import { describe, expect, it } from "vitest";
import { formatDateFr, formatNumberFr, formatRatingFr } from "./format";

describe("formatDateFr", () => {
  it("formats an ISO date in French", () => {
    expect(formatDateFr("2025-02-26")).toBe("26 février 2025");
    expect(formatDateFr("2024-12-08")).toBe("8 décembre 2024");
  });

  it("falls back to the raw value when unparseable", () => {
    expect(formatDateFr("not-a-date")).toBe("not-a-date");
  });
});

describe("formatNumberFr", () => {
  it("groups thousands with a French separator", () => {
    const formatted = formatNumberFr(10000);
    expect(formatted.replace(/\s/g, "")).toBe("10000");
    expect(formatted).not.toBe("10000");
  });
});

describe("formatRatingFr", () => {
  it("uses a French decimal comma and drops trailing .0", () => {
    expect(formatRatingFr(4.7)).toBe("4,7");
    expect(formatRatingFr(4)).toBe("4");
  });
});
