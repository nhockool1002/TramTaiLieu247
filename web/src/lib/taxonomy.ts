export interface TaxonomyNode {
  id: string;
  name: string;
  level: number;
  parent_id: string | null;
  children: TaxonomyNode[];
}

export function normalizeTaxonomyNode(raw: Record<string, unknown>): TaxonomyNode {
  const children = Array.isArray(raw.children)
    ? raw.children
        .filter((c): c is Record<string, unknown> => typeof c === "object" && c !== null)
        .map(normalizeTaxonomyNode)
    : [];
  return {
    id: String(raw.id ?? ""),
    name: typeof raw.name === "string" ? raw.name : "",
    level: typeof raw.level === "number" ? raw.level : 1,
    parent_id: typeof raw.parent_id === "string" ? raw.parent_id : null,
    children,
  };
}
