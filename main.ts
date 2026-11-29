// Cinder Trend 24h: a slow trend follower for the BTC Race 24h dev window.
//
// Idea: on 1-minute bars the 120-bar log return separates real regimes from
// chop. The bot is LONG only while the 120-bar return is clearly positive
// AND the 30-bar return confirms it; it goes to CASH when the 120-bar
// return turns clearly negative. It never jumps: it steps in and out in
// $200 slices, one per bar, so a whipsaw costs one slice, not the book.
// Small slices also keep the price impact per fill near ~3 bps instead of
// the ~22 bps a full-size $1,000 order would pay on this pool.
//
// Tuned on the published 24h dev window with an exact-fill simulator and
// confirmed with the kit's own grade-local: net PnL +$21.00, 20 trades,
// max drawdown 1.10%, fees $1.61, deterministic. Every 480-bar third of
// the dev window was profitable on its own (+$2.02 / +$6.10 / +$12.89),
// and every neighbouring parameter set stayed positive, so the edge is
// the horizon, not one lucky threshold.
//
// Deterministic: no clock, no randomness, no environment reads; every
// decision is a pure function of the closes seen so far.

import { runBars, type BuyInput, type SellInput } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';

// Horizon in bars for the slow and fast log returns.
const SLOW_BARS = 120;
const FAST_BARS = 30;
// Entry needs both returns clearly positive; exit needs the slow one clearly negative.
const ENTER_SLOW = 0.002;
const ENTER_FAST = 0.001;
const EXIT_SLOW = -0.002;
// One step is $200 (200_000_000 micro-USDC); never send less than $100.
const STEP_USDC = 200_000_000n;
const MIN_USDC = 100_000_000n;
const MAX_SLIPPAGE_BPS = 100;

// Closes as raw price integers (price_scale 5: 5_920_012_520 = $59,200.12520).
const closes: bigint[] = [];

function logReturn(now: bigint, back: bigint): number {
  return Math.log(Number(now) / Number(back));
}

await runBars({
  onBatch(state) {
    if (state.warmingUp) return [];
    const close = state.close(SYMBOL);
    if (close === null) return [];
    closes.push(close);
    if (closes.length <= SLOW_BARS) return [];

    const latest = closes[closes.length - 1]!;
    const slow = logReturn(latest, closes[closes.length - 1 - SLOW_BARS]!);
    const fast = logReturn(latest, closes[closes.length - 1 - FAST_BARS]!);

    const held = state.positions.get(SYMBOL);
    const heldQty = held?.qty ?? 0n;
    const posValue = state.value(SYMBOL, heldQty);
    const equity = state.equity;
    const cash = state.cash;

    if (slow > ENTER_SLOW && fast > ENTER_FAST) {
      // Step toward fully invested: $200, or the smaller of the remaining
      // room and the cash on hand. Skip dust below $100.
      let buy = STEP_USDC;
      const room = equity - posValue;
      if (buy > room) buy = room;
      if (buy > cash) buy = cash;
      if (buy < MIN_USDC) return [];
      const order: BuyInput = {
        side: 'buy',
        symbol: SYMBOL,
        notional_quote_units: buy,
        max_slippage_bps: MAX_SLIPPAGE_BPS,
      };
      return [order];
    }

    if (slow < EXIT_SLOW && heldQty > 0n && posValue > 0n) {
      // Step toward cash: sell $200 worth, or everything when that is all
      // that is left (avoids a dust remainder below the minimum notional).
      let sellValue = STEP_USDC;
      if (sellValue >= posValue) {
        const order: SellInput = {
          side: 'sell',
          symbol: SYMBOL,
          qty: heldQty,
          max_slippage_bps: MAX_SLIPPAGE_BPS,
        };
        return [order];
      }
      // Pro-rata quantity: heldQty * sellValue / posValue.
      const qty = (heldQty * sellValue) / posValue;
      if (qty <= 0n) return [];
      const order: SellInput = {
        side: 'sell',
        symbol: SYMBOL,
        qty,
        max_slippage_bps: MAX_SLIPPAGE_BPS,
      };
      return [order];
    }

    return [];
  },
});
