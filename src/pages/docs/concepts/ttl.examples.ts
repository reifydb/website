import type { CodeExample } from '@/lib/examples/types';

export const conceptsTtlDeclareExample: CodeExample = {
    id: 'concepts-ttl-declare',
    title: 'Declare a TTL at Creation',
    code: `create namespace cpt_ttl;
create table cpt_ttl::sessions {
  token: utf8,
  user_id: int32
} with { time: processing, row: { ttl: 30m } };
insert cpt_ttl::sessions [
  { token: "a1", user_id: 1 },
  { token: "b2", user_id: 2 }
];
from cpt_ttl::sessions sort { user_id: asc }`,
    expected: `token | user_id | #rownum
------+---------+--------
a1    | 1       | 1
b2    | 2       | 2`,
  };

export const conceptsTtlTouchResetsExample: CodeExample = {
    id: 'concepts-ttl-touch-resets',
    title: 'Any Write Restarts the Row\'s Clock',
    code: `update cpt_ttl::sessions { user_id: 3 } filter { token == "b2" }`,
    expected: `namespace | table    | updated
----------+----------+--------
cpt_ttl   | sessions | 1`,
  };

export const conceptsTtlNoAnchorExample: CodeExample = {
    id: 'concepts-ttl-no-anchor',
    title: 'There Is No Per-Row Anchor Column',
    description: 'TTL is anchored to the last write, not to a column you pick; the engine rejects an on clause.',
    code: `create table cpt_ttl::events {
  id: int32
} with { time: processing, row: { ttl: 1h, on: created_at } }`,
    expectsError: true,
  };

export const conceptsTtlViewExample: CodeExample = {
    id: 'concepts-ttl-view',
    title: 'A View Carries Its Own Row TTL',
    code: `create table cpt_ttl::orders { id: int32, total: float64 } with { time: processing };
create deferred view cpt_ttl::revenue {
  total: float64
} with { row: { ttl: 30d } } as {
  from cpt_ttl::orders
  aggregate { total: math::sum(total) } by {}
}`,
  };

export const conceptsTtlMemoryOnlyExample: CodeExample = {
    id: 'concepts-ttl-memory-only',
    title: 'Memory-Only Rows with persistent: false',
    code: `create table cpt_ttl::rate_limits {
  key: utf8,
  count: int32
} with { time: processing, row: { ttl: 1m, persistent: false } };
insert cpt_ttl::rate_limits [{ key: "ip:10.0.0.1", count: 1 }];
from cpt_ttl::rate_limits`,
    expected: `key         | count | #rownum
------------+-------+--------
ip:10.0.0.1 | 1     | 1`,
  };

export const conceptsTtlPersistentRequiresTtlExample: CodeExample = {
    id: 'concepts-ttl-persistent-requires-ttl',
    title: 'Non-Persistent Rows Must Have a TTL',
    description: 'Rows that never reach disk have to expire; the engine refuses persistent: false without a ttl.',
    code: `create table cpt_ttl::broken {
  id: int32
} with { row: { persistent: false } }`,
    expectsError: true,
  };

export const conceptsTtlRingbufferExample: CodeExample = {
    id: 'concepts-ttl-ringbuffer',
    title: 'Bound by Count and by Age at Once',
    code: `create ringbuffer cpt_ttl::recent_errors {
  id: int32,
  message: utf8
} with { capacity: 1000, time: processing, row: { ttl: 1d } };
insert cpt_ttl::recent_errors [{ id: 1, message: "timeout" }];
from cpt_ttl::recent_errors`,
    expected: `id | message | #rownum
---+---------+--------
1  | timeout | 1`,
  };

export const conceptsTtlExamples: CodeExample[] = [
  conceptsTtlDeclareExample,
  conceptsTtlTouchResetsExample,
  conceptsTtlNoAnchorExample,
  conceptsTtlViewExample,
  conceptsTtlMemoryOnlyExample,
  conceptsTtlPersistentRequiresTtlExample,
  conceptsTtlRingbufferExample,
];
