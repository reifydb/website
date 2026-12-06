import type { CodeExample } from '@/lib/examples/types';

export const dtScalarExample: CodeExample = {
    id: 'dt-scalar',
    title: 'Numbers, Text, and Booleans',
    code: `create namespace cpt_dt;
create table cpt_dt::items {
  id: int32,
  qty: uint16,
  price: float64,
  exact: decimal,
  name: utf8,
  ok: bool
};
insert cpt_dt::items [
  { id: 1, qty: 3, price: 19.99, exact: 10.5, name: "Widget", ok: true }
];
from cpt_dt::items`,
    expected: `id | qty | price | exact         | name   | ok   | #rownum
---+-----+-------+---------------+--------+------+--------
1  | 3   | 19.99 | 10.5000000000 | Widget | true | 1`,
  };

export const dtTemporalExample: CodeExample = {
    id: 'dt-temporal',
    title: 'Temporal Columns and Literals',
    code: `create table cpt_dt::events {
  day: date,
  at: datetime,
  tod: time,
  span: duration
};
insert cpt_dt::events [
  { day: @2024-03-15, at: @2024-03-15T14:30:00Z, tod: @14:30:00, span: cast("P1DT2H30M", duration) }
];
from cpt_dt::events`,
    expected: `day        | at                             | tod                | span    | #rownum
-----------+--------------------------------+--------------------+---------+--------
2024-03-15 | 2024-03-15T14:30:00.000000000Z | 14:30:00.000000000 | 1d2h30m | 1`,
  };

export const dtIdsBlobExample: CodeExample = {
    id: 'dt-ids-blob',
    title: 'UUIDs and Binary Data',
    code: `create table cpt_dt::assets { ref: uuid4, raw: blob };
insert cpt_dt::assets [
  { ref: cast("550e8400-e29b-41d4-a716-446655440000", uuid4), raw: blob::hex("48656c6c6f") }
];
from cpt_dt::assets map { ref, raw, ref_type: meta::type(ref) }`,
    expected: `ref                                  | raw          | ref_type | #rownum
-------------------------------------+--------------+----------+--------
550e8400-e29b-41d4-a716-446655440000 | 0x48656c6c6f | uuid4    | 1`,
  };

export const dtLiteralTypesExample: CodeExample = {
    id: 'dt-literal-types',
    title: 'What Type a Literal Gets',
    code: `map {
  small: meta::type(42),
  million: meta::type(1_000_000),
  big: meta::type(3_000_000_000),
  fraction: meta::type(4.2),
  text: meta::type("x"),
  flag: meta::type(true),
  day: meta::type(@2024-03-15),
  missing: meta::type(none)
}`,
    expected: `small | million | big  | fraction      | text | flag    | day  | missing
------+---------+------+---------------+------+---------+------+------------
int8  | int32    | int64 | decimal(2, 1) | utf8 | bool | date | option(any)`,
  };

export const dtRangeErrorExample: CodeExample = {
    id: 'dt-range-error',
    title: 'A Value Outside the Column Range Is Rejected',
    description: 'int8 holds -128 to 127. The insert fails with NUMBER_002 and the whole request rolls back, table included.',
    code: `create table cpt_dt::tiny { v: int8 };
insert cpt_dt::tiny [{ v: 128 }]`,
    expectsError: true,
  };

export const dtBigIntExample: CodeExample = {
    id: 'dt-big-int',
    title: 'The Widest Fixed Sizes',
    code: `create table cpt_dt::wide { v: int128, w: uint128 };
insert cpt_dt::wide [
  {
    v: -170_141_183_460_469_231_731_687_303_715_884_105_728,
    w: 340_282_366_920_938_463_463_374_607_431_768_211_455
  }
];
from cpt_dt::wide`,
    expected: `v                                        | w                                       | #rownum
-----------------------------------------+-----------------------------------------+--------
-170141183460469231731687303715884105728 | 340282366920938463463374607431768211455 | 1`,
  };

export const dtWideningExample: CodeExample = {
    id: 'dt-widening',
    title: 'Arithmetic Widens the Result Type',
    code: `map {
  sum: cast(127, int8) + cast(1, int8),
  sum_type: meta::type(cast(127, int8) + cast(1, int8)),
  int4_int4: meta::type(cast(1, int32) + cast(1, int32)),
  int4_int8: meta::type(cast(1, int32) + cast(1, int64)),
  uint4_int4: meta::type(cast(1, uint32) + cast(1, int32)),
  int4_float4: meta::type(cast(1, int32) + cast(1.5, float32)),
  int4_decimal: meta::type(cast(1, int32) + 1.5)
}`,
    expected: `sum | sum_type | int4_int4 | int4_int8 | uint4_int4 | int4_float4 | int4_decimal
----+----------+-----------+-----------+------------+-------------+---------------
128 | int16     | int64      | int128     | int64       | float64      | decimal(12, 1)`,
  };

export const dtFloatDecimalExample: CodeExample = {
    id: 'dt-float-decimal',
    title: 'Decimal Is Exact, float32 Is Not',
    code: `map {
  exact: 0.1 + 0.2,
  exact_type: meta::type(0.1 + 0.2),
  f4_doubled: cast(19.99, float32) * 2,
  f8_doubled: cast(19.99, float64) * 2
}`,
    expected: `exact | exact_type    | f4_doubled       | f8_doubled
------+---------------+------------------+-----------
0.3   | decimal(2, 1) | 39.9799995422363 | 39.98`,
  };

export const dtInsertCoercionExample: CodeExample = {
    id: 'dt-insert-coercion',
    title: 'Inserts Convert Values to the Column Type',
    code: `create table cpt_dt::coerce { n: int32, s: utf8 };
insert cpt_dt::coerce [
  { n: "7", s: 42 },
  { n: 2.9, s: "x" }
];
from cpt_dt::coerce`,
    expected: `n | s  | #rownum
--+----+--------
2 | x  | 2
7 | 42 | 1`,
  };

export const dtCastExample: CodeExample = {
    id: 'dt-cast',
    title: 'Explicit Conversion with cast',
    code: `map {
  day: cast("2024-03-15", date),
  tod: cast("14:30:00", time),
  span: cast("P10D", duration),
  truncated: cast(3.7, int32),
  from_text: cast("true", bool),
  from_number: cast(1, bool)
}`,
    expected: `day        | tod                | span | truncated | from_text | from_number
-----------+--------------------+------+-----------+-----------+------------
2024-03-15 | 14:30:00.000000000 | 10d  | 3         | true      | true`,
  };

export const dtCastErrorExample: CodeExample = {
    id: 'dt-cast-error',
    title: 'A Cast That Cannot Parse Fails',
    description: 'Text that is not a number fails with CAST_002, wrapping the underlying NUMBER_001 diagnostic.',
    code: `map { x: cast("abc", int32) }`,
    expectsError: true,
  };

export const dtOptionExample: CodeExample = {
    id: 'dt-option',
    title: 'option(T) Columns Hold none',
    code: `create table cpt_dt::notes { id: int32, note: option(utf8) };
insert cpt_dt::notes [{ id: 1 }, { id: 2, note: "hi" }];
from cpt_dt::notes map { id, note, note_type: meta::type(note), id_type: meta::type(id) }`,
    expected: `id | note   | note_type    | id_type | #rownum
---+--------+--------------+---------+--------
2  | hi     | option(utf8) | int32    | 2
1  | ⟪none⟫ | option(utf8) | int32    | 1`,
  };

export const dtStringConcatExample: CodeExample = {
    id: 'dt-string-concat',
    title: 'Text Concatenation Converts the Other Side',
    code: `map { label: "id-" + 42, flag: "ok=" + true }`,
    expected: `label | flag
------+--------
id-42 | ok=true`,
  };

export const architectureTypesExamples: CodeExample[] = [
  dtScalarExample,
  dtTemporalExample,
  dtIdsBlobExample,
  dtLiteralTypesExample,
  dtRangeErrorExample,
  dtBigIntExample,
  dtWideningExample,
  dtFloatDecimalExample,
  dtInsertCoercionExample,
  dtCastExample,
  dtCastErrorExample,
  dtOptionExample,
  dtStringConcatExample,
];
