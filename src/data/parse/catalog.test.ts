import { parseClauses, parsePlaces } from './catalog';

describe('parsePlaces / parseClauses', () => {
  it('accepts active and inactive entries', () => {
    expect(
      parsePlaces([
        { id: 'pl-1', name: 'Club', active: true },
        { id: 'pl-2', name: 'Cerrado', active: false },
      ]).map((p) => p.active),
    ).toEqual([true, false]);
  });

  it('requires an explicit active flag', () => {
    expect(() => parseClauses([{ id: 'c-1', name: 'Punto de oro' }])).toThrow(
      'Invalid data at clauses[0].active: expected true or false',
    );
  });

  it('rejects duplicate ids', () => {
    const entry = { id: 'pl-1', name: 'Club', active: true };
    expect(() => parsePlaces([entry, entry])).toThrow(/duplicate id "pl-1"/);
  });
});
