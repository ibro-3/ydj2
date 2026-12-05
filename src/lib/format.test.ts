import { describe, expect, it } from "vitest";
import { formatDateFr, formatNumberFr, formatRatingFr, normalizeDjiboutiPhone, telHref, whatsappHref } from "./format";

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

describe("phone normalization", () => {
  it("normalizes harvested formats to country-code digits", () => {
    expect(normalizeDjiboutiPhone("0025377474163")).toBe("25377474163");
    expect(normalizeDjiboutiPhone("+(253) 21 32 80 00")).toBe("25321328000");
    expect(normalizeDjiboutiPhone("77 60 40 69")).toBe("25377604069");
    expect(normalizeDjiboutiPhone(null)).toBeNull();
  });

  it("builds tel: and wa.me links", () => {
    expect(telHref("77 60 40 69")).toBe("tel:+25377604069");
    expect(whatsappHref("+25377544707")).toMatch(/^https:\/\/wa\.me\/25377544707\?text=/);
    expect(whatsappHref(null)).toBeNull();
  });
});
