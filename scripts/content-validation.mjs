// Kept independent of the application so the same rules can be tested with fixtures.
export function validateContent(categories, connections) {
  const errors = [];
  const categoryIds = new Set();
  const refs = new Set();
  const text = (value) => typeof value === "string" && value.trim().length > 0;
  for (const category of categories) {
    if (!text(category.id) || category.id.includes("/")) errors.push(`Invalid category id: ${category.id}`);
    if (categoryIds.has(category.id)) errors.push(`Duplicate category id: ${category.id}`);
    categoryIds.add(category.id);
    if (!text(category.title) || !text(category.description)) errors.push(`Category ${category.id} requires title and description`);
    if (!Array.isArray(category.items)) { errors.push(`Category ${category.id} requires an items array`); continue; }
    const ids = new Set();
    for (const item of category.items) {
      if (!text(item.id) || item.id.includes("/")) errors.push(`Invalid item id in ${category.id}: ${item.id}`);
      if (ids.has(item.id)) errors.push(`Duplicate item id in ${category.id}: ${item.id}`);
      ids.add(item.id);
      if (!text(item.title) || !text(item.description)) errors.push(`Item ${category.id}/${item.id} requires title and description`);
      refs.add(`${category.id}/${item.id}`);
    }
  }
  for (const connection of connections) {
    if (!refs.has(connection.from)) errors.push(`Unknown relationship endpoint: ${connection.from}`);
    if (!refs.has(connection.to)) errors.push(`Unknown relationship endpoint: ${connection.to}`);
    if (!text(connection.label)) errors.push(`Relationship ${connection.from} -> ${connection.to} requires a label`);
  }
  return errors;
}
