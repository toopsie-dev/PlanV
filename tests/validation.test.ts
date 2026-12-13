import { describe, expect, it } from "vitest";
import { parseTemplateItems } from "../src/lib/validation";

describe("parseTemplateItems", () => {
  it("parses the structured JSON item list", () => {
    expect(parseTemplateItems(JSON.stringify(["Cut clips", "Create montage"]))).toEqual([
      "Cut clips",
      "Create montage",
    ]);
  });

  it("trims and removes empty JSON items", () => {
    expect(parseTemplateItems(JSON.stringify(["  Cut clips  ", "", "   "]))).toEqual(["Cut clips"]);
  });

  it("supports legacy newline-separated items", () => {
    expect(parseTemplateItems("Cut clips\nCreate montage\n")).toEqual(["Cut clips", "Create montage"]);
  });

  it("rejects malformed JSON", () => {
    expect(parseTemplateItems('["incomplete"')).toEqual([]);
  });
});
