import type { CodeExample } from '@/lib/examples/types';

export const quickstartCreateTableExample: CodeExample = {
    id: 'quickstart-create-table',
    title: 'Create a Table',
    code: `create namespace shop;
create table shop::orders { id: int32, item: utf8, amount: float64, status: utf8 }`,
  };

export const quickstartCreateViewExample: CodeExample = {
    id: 'quickstart-create-view',
    title: 'Create a Transactional View',
    code: `create transactional view shop::open_orders { id: int32, item: utf8, amount: float64 } as {
  from shop::orders
  filter { status == "open" }
  map { id, item, amount }
}`,
  };

export const quickstartInsertExample: CodeExample = {
    id: 'quickstart-insert',
    title: 'Insert Rows',
    code: `INSERT shop::orders [
  { id: 1, item: "keyboard", amount: 89.0, status: "open" },
  { id: 2, item: "monitor", amount: 349.5, status: "open" },
  { id: 3, item: "cable", amount: 12.5, status: "shipped" },
  { id: 4, item: "desk", amount: 420.0, status: "shipped" }
]`,
    expected: `namespace | table  | inserted
----------+--------+---------
shop      | orders | 4`,
  };

export const quickstartQueryTableExample: CodeExample = {
    id: 'quickstart-query-table',
    title: 'Query the Table',
    code: `from shop::orders
filter { status == "open" }
sort { id: asc }`,
    expected: `id | item     | amount | status | #rownum
---+----------+--------+--------+--------
1  | keyboard | 89     | open   | 1
2  | monitor  | 349.5  | open   | 2`,
  };

export const quickstartQueryViewExample: CodeExample = {
    id: 'quickstart-query-view',
    title: 'Query the View',
    code: `from shop::open_orders
sort { id: asc }`,
    expected: `id | item     | amount | #rownum
---+----------+--------+--------
1  | keyboard | 89     | 1
2  | monitor  | 349.5  | 2`,
  };

export const quickstartShipOrderExample: CodeExample = {
    id: 'quickstart-ship-order',
    title: 'Update a Row',
    code: `UPDATE shop::orders { status: "shipped" } FILTER { id == 1 }`,
    expected: `namespace | table  | updated
----------+--------+--------
shop      | orders | 1`,
  };

export const quickstartViewUpdatedExample: CodeExample = {
    id: 'quickstart-view-updated',
    title: 'The View Maintained Itself',
    code: `from shop::open_orders
sort { id: asc }`,
    expected: `id | item    | amount | #rownum
---+---------+--------+--------
2  | monitor | 349.5  | 2`,
  };

export const quickstartAggregateExample: CodeExample = {
    id: 'quickstart-aggregate',
    title: 'Aggregate Revenue by Status',
    code: `from shop::orders
aggregate { revenue: math::sum(amount), orders: math::count(id) } by { status }
sort { status: asc }`,
    expected: `status  | revenue | orders
--------+---------+-------
open    | 349.5   | 1
shipped | 521.5   | 3`,
  };

export const guidesQuickStartExamples: CodeExample[] = [
  quickstartCreateTableExample,
  quickstartCreateViewExample,
  quickstartInsertExample,
  quickstartQueryTableExample,
  quickstartQueryViewExample,
  quickstartShipOrderExample,
  quickstartViewUpdatedExample,
  quickstartAggregateExample,
];
