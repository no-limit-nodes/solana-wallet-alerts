<h1 align="center">Solana Wallet Tracker with Telegram and Discord Alerts</h1>

<p align="center">
  <b>Watch multiple Solana addresses in one terminal and forward activity to your chat.</b><br>
  <sub>The CLI subscribes to confirmed transaction logs and emits one JSON line per wallet and signature. Use <a href="https://app.nolimitnodes.com/dashboard">NoLimitNodes Solana WebSockets</a> or supply your own endpoint.</sub>
</p>

<p align="center">
  <a href="#quickstart"><img alt="Node.js 22+" src="https://img.shields.io/badge/Node.js-22%2B-338844?style=flat-square"></a>
  <a href="#how-it-works"><img alt="Solana mainnet" src="https://img.shields.io/badge/Solana-mainnet-9945FF?style=flat-square"></a>
  <a href="https://nolimitnodes.com"><img alt="Powered by NoLimitNodes" src="https://img.shields.io/badge/powered%20by-NoLimitNodes-FBDE00?style=flat-square&amp;labelColor=000000"></a>
</p>

<p align="center">
  <a href="#quickstart">Quickstart</a> · <a href="#live-data">Live data</a> · <a href="#how-it-works">How it works</a> · <a href="#limits">Limits</a>
</p>

## Quickstart

Use Node.js 22 or later. The demo runs locally without credentials.

```sh
git clone https://github.com/no-limit-nodes/solana-wallet-alerts.git
cd solana-wallet-alerts
npm ci
npm run demo
npm test
```

The demo prints one simulated successful transaction at slot 123. It never sends chat alerts.

## Live data

Set `NLN_API_KEY` in your environment or provide an authenticated `WS_URL` for another Solana WebSocket provider. Replace each argument with a public wallet address. No signing key is needed.

```sh
node index.js YOUR_FIRST_ADDRESS YOUR_SECOND_ADDRESS
```

Wait for a watching confirmation per address. Live events go to stdout and connection messages go to stderr. Press Ctrl+C to exit.

| Optional environment variables | Action |
| --- | --- |
| `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` | Send a Telegram message per event |
| `DISCORD_WEBHOOK_URL` | Post each event to Discord |

Set only the destinations you want. Both receive the tracked address, status, slot and a Solscan link. Keep tokens and webhook URLs private. Try a low-volume wallet first.

## How it works

Each distinct address gets its own `logsSubscribe` request with confirmed commitment. The client maps subscription IDs back to addresses, including when acknowledgments arrive out of order. It keeps the most recent 5,000 wallet and signature pairs in memory to suppress repeated notifications within a connection.

## Limits

A mention can include failed transactions and activity initiated by someone else. Transfers that reference only a token account can be missed. Confirmed transactions may roll back. Links assume mainnet.

The client reconnects with backoff after disconnects. Events during downtime are lost. A rejected subscription stops the process. Chat delivery is best effort, with no queue or retries. High traffic can exceed provider or chat limits.

## Related repositories

More open-source tools from NoLimitNodes:

- [solana-copy-trading-bot](https://github.com/no-limit-nodes/solana-copy-trading-bot): Mirror a Solana wallet's buys and sells in real time
- [pumpfun-sniper-bot](https://github.com/no-limit-nodes/pumpfun-sniper-bot): Open-source pump.fun sniper bot with paper trading by default
- [SOL-dex-arbitrage-scanner](https://github.com/no-limit-nodes/SOL-dex-arbitrage-scanner): Rank Solana DEX arbitrage opportunities by net edge after fees
- [solana-wallet-pnl-tracker](https://github.com/no-limit-nodes/solana-wallet-pnl-tracker): Estimate realized PnL and open positions for a Solana wallet

See [all NoLimitNodes repositories](https://github.com/no-limit-nodes).
