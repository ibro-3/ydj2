import { describe, expect, it } from "vitest";
import { mapBusinessRow, mapPostRow, type BusinessRow, type PostRow } from "./mapping";

const baseRow: BusinessRow = {
  slug: "sheraton",
  name: "Sheraton",
  description: "Hotel",
  paragraphs: '["Para 1","Para 2"]',
  category_name: "Hôtel (fiche)",
  joined_category_name: "Hôtel",
  category_id: 1,
  address: "Plateau, Djibouti",
  district: null,
  phone: "213535353",
  whatsapp: null,
  email: null,
  website: null,
  rating: "4.5",
  reviews_count: 12,
  image: "/assets/business/x.webp",
  hours: null,
  socials: '{"facebook":"https://facebook.example/sheraton"}',
  gallery: null,
  lat: "11.594726",
  lng: "43.145783",
};

describe("mapBusinessRow", () => {
  it("converts DECIMAL strings to numbers and parses JSON columns given as strings", () => {
    const business = mapBusinessRow(baseRow);
    expect(business.rating).toBe(4.5);
    expect(business.paragraphs).toEqual(["Para 1", "Para 2"]);
    expect(business.socials).toEqual({ facebook: "https://facebook.example/sheraton" });
    expect(business.hours).toEqual([]);
    expect(business.gallery).toEqual([]);
  });

  it("prefers the joined category name and falls back to the stored name", () => {
    expect(mapBusinessRow(baseRow).category).toBe("Hôtel");
    expect(mapBusinessRow({ ...baseRow, joined_category_name: null }).category).toBe("Hôtel (fiche)");
  });

  it("builds coords only when both lat and lng are present", () => {
    expect(mapBusinessRow(baseRow).coords).toEqual({ lat: 11.594726, lng: 43.145783 });
    expect(mapBusinessRow({ ...baseRow, lat: null }).coords).toBeNull();
    expect(mapBusinessRow({ ...baseRow, rating: null }).rating).toBeNull();
  });

  it("survives invalid JSON by falling back to empty values", () => {
    const business = mapBusinessRow({ ...baseRow, paragraphs: "not json", socials: "{" });
    expect(business.paragraphs).toEqual([]);
    expect(business.socials).toEqual({});
  });
});

describe("mapPostRow", () => {
  it("formats the publication date as YYYY-MM-DD", () => {
    const row: PostRow = {
      id: 17,
      slug: "post",
      title: "Titre",
      category: "Conseils",
      author: "Yacine",
      date: "February 26, 2025",
      date_iso: "2025-02-26",
      image: null,
      content_html: "<p>Bonjour</p>",
    };
    const post = mapPostRow(row);
    expect(post.dateISO).toBe("2025-02-26");
    expect(post.contentHtml).toBe("<p>Bonjour</p>");
  });

  it("accepts Date objects for date_iso", () => {
    const post = mapPostRow({
      id: 1,
      slug: "p",
      title: "T",
      category: "C",
      author: "A",
      date: "September 2, 2024",
      date_iso: new Date(Date.UTC(2024, 8, 2)),
      image: null,
      content_html: "",
    });
    expect(post.dateISO).toBe("2024-09-02");
  });
});
