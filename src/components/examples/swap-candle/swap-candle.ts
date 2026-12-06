export interface Swap {
  id: number;
  slot: number;
  isBuy: boolean;
  size: number;
  price: number;
}

export const SLOTS_PER_BUCKET = 10;

export const RAW_TABLE = 'market::raw_swaps';

export const RAW_COLUMNS = ['pool', 'amount0', 'amount1', 'zero_for_one'];

export const NORMALIZED_VIEW = 'market::normalized';

const POOLS = `create table market::pools { pool: utf8, base_decimals: int32, quote_decimals: int32 }`;

const POOL_ROWS = `insert market::pools [{ pool: "rdb-usd", base_decimals: 9, quote_decimals: 6 }]`;

export const RAW_DDL = `create table ${RAW_TABLE} {
  id: int64, slot: int64, pool: utf8,
  amount0: int64, amount1: int64, zero_for_one: bool
}`;

export const NORMALIZED_DDL = `create deferred view ${NORMALIZED_VIEW} {
  id: int64, slot: int64, venue: utf8, price: float64,
  base_volume: float64, quote_volume: float64, is_buy: bool
} as {
  from ${RAW_TABLE}
  inner join { from market::pools } as p using (pool, p.pool)
  map {
    id, slot, venue: "rdb-usd",
    base_volume: cast(amount0, float64) / math::power(10.0, cast(p_base_decimals, float64)),
    quote_volume: cast(amount1, float64) / math::power(10.0, cast(p_quote_decimals, float64)),
    is_buy: zero_for_one == false
  }
  extend { price: quote_volume / base_volume }
}`;

const TRADES_DDL = `create deferred view market::trades {
  id: int64, slot: int64, venue: utf8, price: float64,
  base_volume: float64, quote_volume: float64, is_buy: bool
} as {
  from ${NORMALIZED_VIEW}
  map { id, slot, venue, price, base_volume, quote_volume, is_buy }
}`;

const BLOCK_DDL = `create deferred view market::block {
  slot: int64, vwap: float64, volume: float64, buy_volume: float64, swaps: int64
} as {
  from market::trades
  extend { pv: price * base_volume, bv: quote_volume * cast(is_buy, float64) }
  aggregate {
    pvs: math::sum(pv), bvs: math::sum(base_volume), volume: math::sum(quote_volume),
    buy_volume: math::sum(bv), swaps: math::count(slot)
  } by { slot }
  map { slot, vwap: pvs / bvs, volume, buy_volume, swaps }
}`;

const VOLUME_DDL = `create deferred view market::volume {
  bucket: int64, volume: float64, buy_volume: float64, swaps: int64
} as {
  from market::block
  extend { bucket: slot / ${SLOTS_PER_BUCKET} }
  aggregate { volume: math::sum(volume), buy_volume: math::sum(buy_volume), swaps: math::sum(swaps) } by { bucket }
}`;

const TWAP_DDL = `create deferred view market::twap { bucket: int64, twap: float64, slots: int64 } as {
  from market::block
  extend { bucket: slot / ${SLOTS_PER_BUCKET} }
  aggregate { twap: math::avg(vwap), slots: math::count(slot) } by { bucket }
}`;

const CANDLE_SPAN_DDL = `create deferred view market::candle_span {
  bucket: int64, first_slot: int64, last_slot: int64, high: float64, low: float64
} as {
  from market::block
  extend { bucket: slot / ${SLOTS_PER_BUCKET} }
  aggregate {
    first_slot: math::min(slot), last_slot: math::max(slot),
    high: math::max(vwap), low: math::min(vwap)
  } by { bucket }
}`;

export const CANDLES_DDL = `create deferred view market::candles {
  bucket: int64, open: float64, high: float64, low: float64, close: float64
} as {
  from market::candle_span
  inner join { from market::block } as o using (first_slot, o.slot)
  inner join { from market::block } as c using (last_slot, c.slot)
  map { bucket, open: o_vwap, high, low, close: c_vwap }
}`;

export const SETUP = [
  'create namespace market',
  POOLS,
  POOL_ROWS,
  RAW_DDL,
  NORMALIZED_DDL,
  TRADES_DDL,
  BLOCK_DDL,
  VOLUME_DDL,
  TWAP_DDL,
  CANDLE_SPAN_DDL,
  CANDLES_DDL,
].join(';\n');

export const READS = {
  raw: (id: number) => `from ${RAW_TABLE} filter { id == ${id} }`,
  normalized: (id: number) => `from ${NORMALIZED_VIEW} filter { id == ${id} }`,
  trades: 'from market::trades sort { id } take 4',
  block: 'from market::block sort { slot } take 3',
  volume: 'from market::volume sort { bucket } take 2',
  twap: 'from market::twap sort { bucket } take 2',
  candles: 'from market::candles sort { bucket } take 8',
  live: 'from market::candles\ntake 10',
};

function units(amount: number, decimals: number): number {
  return Math.round(amount * 10 ** decimals);
}

export function insertSwaps(swaps: Swap[]): string {
  const rows = swaps.map(
    (s) =>
      `{ id: ${s.id}, slot: ${s.slot}, pool: "rdb-usd", amount0: ${units(s.size, 9)}, amount1: ${units(s.size * s.price, 6)}, zero_for_one: ${!s.isBuy} }`,
  );
  return `insert ${RAW_TABLE} [${rows.join(', ')}]`;
}
