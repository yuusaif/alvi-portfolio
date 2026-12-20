import { test } from "node:test";
import assert from "node:assert/strict";
import { validateContent } from "../../scripts/content-validation.mjs";

const category = () => ({ id: "work", title: "Work", description: "Work items", items: [{ id: "one", title: "One", description: "First" }] });
test("accepts existing relationship endpoints", () => {
  assert.deepEqual(validateContent([category()], [{ from: "work/one", to: "work/one", label: "related" }]), []);
});
test("reports duplicate IDs, missing fields and broken endpoints", () => {
  const item = category();
  item.items.push({ id: "one", title: "", description: "" });
  const errors = validateContent([item, category()], [{ from: "work/missing", to: "unknown/x", label: "" }]);
  assert.ok(errors.some((e) => e.includes("Duplicate category")));
  assert.ok(errors.some((e) => e.includes("Duplicate item")));
  assert.ok(errors.some((e) => e.includes("requires title")));
  assert.equal(errors.filter((e) => e.includes("Unknown relationship endpoint")).length, 2);
  assert.ok(errors.some((e) => e.includes("requires a label")));
});
