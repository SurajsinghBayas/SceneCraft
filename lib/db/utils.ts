// Utility for ordering by DESC in Drizzle
export function desc(column: any) {
  return { ...column, order: 'desc' };
}
