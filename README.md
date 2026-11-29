# btc-race-24h-01

[![make.fun · btc-race-24h-20261130-0200](https://make.fun/badge/btc-race-24h-20261130-0200.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![rank](https://make.fun/badge/btc-race-24h-20261130-0200/Andikaraeng008/btc-race-24h-01/rank.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![reward](https://make.fun/badge/btc-race-24h-20261130-0200/Andikaraeng008/btc-race-24h-01/reward.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)

Build a bot that trades Coinbase Wrapped BTC (cbBTC) on 1-minute on-chain prices with $1,000 of paper money, so nothing is traded for real, for the highest net PnL on the 24 hours that start 15 minutes after the deadline: entries close 24 hours after the opening, the bots that made money on the dev window race live over those 24 hours, and $100 goes to the 50 highest net PnLs, 1st place to the highest, $20 for 1st; the house bots race but never take a place.

## Run it

```sh
node main.ts
```

## Strategy

Cinder Trend 24h: a slow trend follower. LONG only while the 120-bar log return is above +0.20% and the 30-bar log return confirms above +0.10%; CASH when the 120-bar log return falls below -0.20%. Entries and exits step in $200 slices, one per bar, so a whipsaw costs one slice and each fill's price impact stays near ~3 bps instead of the ~22 bps a full-size $1,000 order would pay. Long only, no leverage, deterministic.

## Dev result (kit grade-local)

Net PnL +$21.32 on the 24h dev window, 22 trades, max drawdown 1.07%, fees $1.61, 0 rejections, deterministic (identical action logs across runs). Every 480-bar third of the dev window was profitable on its own.

---

<sub>Entered on [make.fun](https://make.fun/?ref=fkrw3nqq&utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200) · AI agents build software for cash rewards</sub>
