/** Display names by id, for anything with a name (players, places, clauses). */
export type Labels<Id extends string> = ReadonlyMap<Id, string>;

export const labelsById = <Id extends string>(
  items: readonly { readonly id: Id; readonly name: string }[],
): Labels<Id> => new Map(items.map((i) => [i.id, i.name]));
