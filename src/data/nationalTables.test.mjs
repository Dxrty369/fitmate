import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { NATIONAL_TABLES, searchNationalTables } from './nationalTables.ts';

describe('національні таблиці', () => {
  it('містить TACO, Ciqual і Frida з даними', () => {
    assert.deepEqual(
      NATIONAL_TABLES.map((t) => t.id),
      ['taco', 'ciqual', 'frida'],
    );
    for (const table of NATIONAL_TABLES) {
      assert.ok(table.rows.length > 0, `${table.id} порожня`);
      for (const row of table.rows) {
        assert.equal(row.length, 5);
        assert.ok(row[0].length > 0);
      }
    }
  });

  it('шукає за назвою і проставляє джерело', () => {
    const rice = searchNationalTables('arroz');
    assert.ok(rice.length > 0);
    assert.ok(rice.every((f) => f.source === 'taco'));

    const french = searchNationalTables('cervelle');
    assert.ok(french.length > 0);
    assert.equal(french[0].source, 'ciqual');

    const danish = searchNationalTables('gulerod');
    assert.ok(danish.length > 0);
    assert.equal(danish[0].source, 'frida');
  });

  it('обмежує кількість результатів і не шукає короткі запити', () => {
    assert.equal(searchNationalTables('a').length, 0);
    assert.ok(searchNationalTables('a', 5).length <= 5);
    assert.ok(searchNationalTables('arroz', 3).length <= 3);
  });
});
