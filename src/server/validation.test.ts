import { describe, expect, it } from "vitest";
import { validateBusinessSignup, validateContactMessage, validateReview } from "./validation";

describe("validateContactMessage", () => {
  it("accepts a complete message and trims whitespace", () => {
    const result = validateContactMessage({
      name: "  Amina Ali ",
      email: " amina@exemple.com",
      subject: "Question",
      message: "Bonjour",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toEqual({
        name: "Amina Ali",
        email: "amina@exemple.com",
        subject: "Question",
        message: "Bonjour",
      });
    }
  });

  it("rejects a missing message and an invalid email", () => {
    expect(validateContactMessage({ name: "A", email: "amina@exemple.com" }).ok).toBe(false);
    expect(validateContactMessage({ name: "A", email: "pas-un-email", message: "Salut" }).ok).toBe(false);
  });

  it("rejects non-object bodies and overlong fields", () => {
    expect(validateContactMessage("not an object").ok).toBe(false);
    expect(
      validateContactMessage({ name: "A", email: "a@b.co", message: "x".repeat(5001) }).ok,
    ).toBe(false);
  });
});

describe("validateReview", () => {
  it("accepts a complete review", () => {
    const result = validateReview({ name: "Omar", email: "omar@exemple.com", rating: 4, comment: "Bien" });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.rating).toBe(4);
  });

  it("rejects ratings outside 1..5 or non-integer", () => {
    for (const rating of [0, 6, 3.5, "5", null]) {
      expect(validateReview({ name: "O", email: "o@b.co", rating, comment: "x" }).ok).toBe(false);
    }
  });
});

describe("validateBusinessSignup", () => {
  it("accepts a complete signup with a numeric category id", () => {
    const result = validateBusinessSignup({
      planId: 2,
      planName: "Business",
      businessName: "Café du Port",
      categoryId: 12,
      phone: "+25377000000",
      email: "cafe@exemple.dj",
      website: "",
      address: "Plateau, Djibouti",
      description: "Un café",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.categoryId).toBe(12);
      expect(result.data.website).toBeNull();
    }
  });

  it("rejects a signup without a business name or address", () => {
    expect(validateBusinessSignup({ phone: "1", email: "a@b.co", address: "X" }).ok).toBe(false);
    expect(validateBusinessSignup({ businessName: "X", phone: "1", email: "a@b.co" }).ok).toBe(false);
  });

  it("rejects a malformed website URL", () => {
    const result = validateBusinessSignup({
      businessName: "X",
      phone: "1",
      email: "a@b.co",
      address: "X",
      website: "pas une url",
    });
    expect(result.ok).toBe(false);
  });
});
