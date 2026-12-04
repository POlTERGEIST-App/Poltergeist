# User Guide: Query Stellar Accounts

Analyze Stellar account history via Horizon API to detect on-chain suspicious patterns.

---

## Getting Started

### No File Upload Required

Unlike log file analysis, querying Stellar accounts requires **no file upload**:

1. Go to [poltergeist.vercel.app](https://poltergeist.vercel.app)
2. Find the **"Analyse a Stellar Account"** section
3. Enter a Stellar address (G...)
4. Choose network (testnet or mainnet)
5. Click "Analyze"

---

## Understanding Stellar Addresses

### Format

A Stellar address starts with **G** or **M** and is **56 characters** long:

```
GDEM...AAAA (G + 55 characters)
MDEMO...AAAA (M + 55 characters)
```

### Where to Find

- **Your wallet**: Check Freighter, Lobstr, Stellar.Expert, or other wallet
- **Network scanner**: [Stellar.Expert](https://stellar.expert/explorer/testnet) search bar
- **Blockchain explorer**: Look up transaction by hash, check signer address

### Valid Examples

```
GBPL67G7DGVQEMTF2CVML37DJUCjohnston
GDGFSP4QNA4ZWHD3VMHZK5KJFQY4P2WYZCTM45MRZFG2JSLQCDXXJXG
```

### Invalid Examples

```
1GBNPL67G7DGVQEMTF2CVML37DJUCJOHNSTON    ← starts with 1, not G/M
GBPL67G7DGVQEMTF2CVML37DJUCJOHNSTONXYZ  ← too long
gdem...aaaa                              ← lowercase (must be uppercase)
```

---

## Choosing a Network

### Testnet (Recommended for Learning)

- **Purpose**: Testing, learning, demos
- **Free funds**: Use [Friendbot](https://developers.stellar.org/guides/get-started/create-account) to fund accounts
- **Data**: Less real-world traffic, easier to study
- **Reset**: May be reset periodically

**Use testnet if**:
- You're learning blockchain forensics
- Analyzing test accounts
- Running demos

### Mainnet (Real Stellar Network)

- **Purpose**: Production accounts with real XLM
- **Data**: All live Stellar transactions
- **Cost**: None (read-only via Horizon)
- **Persistence**: Data never reset

**Use mainnet if**:
- Investigating real accounts
- Analyzing production DApps
- Research or compliance

---

## Submitting a Query

1. **Enter address**: Paste G... or M... address (56 chars)
2. **Select network**: Testnet or Mainnet (radio buttons)
3. **Click "Analyze"**: Submit query
4. **Wait**: 2–10 seconds for Horizon API response
5. **View results**: Dashboard, graph, timeline, report

---

## Reading the Results

### Dashboard

**KPIs**:
- **Total Operations**: Count of all account operations analyzed (up to 1,000 from most recent)
- **Suspicious Operations**: Operations matching detection rules
- **Time Range**: First and last operation timestamp
- **Accounts Involved**: Unique recipient/sender addresses
- **Severity**: Highest severity among findings

**Note**: "Accounts Involved" replaces "Affected IPs" (Stellar-specific)

---

### Evidence Table

For Stellar queries, the evidence table shows **different columns** than log analysis:

```
Timestamp              | From (Address) | To (Address) | Action | Asset | Amount | Status
2024-01-15T10:23:45Z | GDEM...AAAA    | GDEM...BBBB  | payment| XLM   | 10.0   | success
2024-01-15T10:24:12Z | GDEM...AAAA    | GDEM...CCCC  | payment| USDC  | 100.0  | success
```

**Columns**:
- **Timestamp**: Operation creation time (UTC)
- **From**: Sender address (shortened: GDEM…AAAA)
- **To**: Recipient address (shortened)
- **Action**: Operation type (payment, create_account, etc.)
- **Asset**: XLM or asset code (USDC, BTC, etc.)
- **Amount**: How much was transferred
- **Status**: success or failed
- **TxHash**: Click to view on StellarExpert

**Copy address**: Click any shortened address to copy full address

---

### Interactive Graph

**Nodes represent Stellar addresses** (instead of IPs):

- **Suspicious nodes**: Shown in red (high severity pattern)
- **Normal nodes**: Shown in gray (low/medium severity)
- **Edges**: Connections (payment paths between accounts)

**Hover**: Shows account address (shortened), payment count, severity

---

### Timeline Replay

Watch payments flow chronologically:

1. **Play**: Transactions appear in time order
2. **Slider**: Jump to any point in account history
3. **Speed**: 1x, 2x, 4x (or manual frame-by-frame)
4. **Watch connections**: Payments highlight between accounts

---

## Detecting Stellar Patterns

### Payment Burst

**Pattern**: ≥30 payments in 5 minutes

**Indicators**:
- Same source account sends many payments rapidly
- Likely rapid distribution (airdrop, payout, spam)

**Example timeline**:
```
10:00:01 - GDEM...AAAA sends 1 XLM to GDEM...XXXX
10:00:05 - GDEM...AAAA sends 1 XLM to GDEM...YYYY
10:00:12 - GDEM...AAAA sends 1 XLM to GDEM...ZZZZ
... [30+ in 5 minutes]
```

**Next steps**:
- Is this an announced airdrop? Check Stellar community channels
- Is this a payment processor? Normal activity for DEX or escrow
- Is this suspicious? Consider blocking or monitoring account

---

### Dusting

**Pattern**: ≥20 tiny payments (<1 XLM) to unique recipients in 1 hour

**Indicators**:
- Microtransactions to many different accounts
- Phishing prep (send dust, then link to theft)
- Account enumeration or mapping

**Example**:
```
10:00:00 - GDEM...AAAA sends 0.0001 XLM to GDEM...ADDR1
10:05:00 - GDEM...AAAA sends 0.0001 XLM to GDEM...ADDR2
10:10:00 - GDEM...AAAA sends 0.0001 XLM to GDEM...ADDR3
... [20+ recipients]
```

**Next steps**:
- Did you recognize the dust amounts?
- Do you recognize the sender?
- Block or ignore if confirmed safe

---

### Account Fanout

**Pattern**: ≥10 `create_account` operations in 1 hour

**Indicators**:
- Rapid account creation (Sybil attack, farming, botnet)
- One account spawning many child accounts

**Example**:
```
10:00:00 - Create GNEW...001
10:05:00 - Create GNEW...002
10:10:00 - Create GNEW...003
... [10+ new accounts]
```

**Next steps**:
- Are these legitimately yours (account recovery, testing)?
- Potential Sybil attack if external accounts
- Monitor for further suspicious patterns

---

### Round Trip

**Pattern**: ≥5 cycles of A→B→A payments in 1 hour

**Indicators**:
- Circular flow (money washing, value pump)
- Account A pays B, B pays A, repeat

**Example**:
```
10:00:00 - GDEM...AAAA sends 100 XLM to GDEM...BBBB
10:02:00 - GDEM...BBBB sends 90 XLM to GDEM...AAAA
10:05:00 - GDEM...AAAA sends 100 XLM to GDEM...BBBB
10:07:00 - GDEM...BBBB sends 90 XLM to GDEM...AAAA
... [5+ cycles]
```

**Next steps**:
- Is this a known escrow or settlement pattern?
- Check if accounts are related (may be legitimate)
- Or potential market manipulation

---

### Large Transfer

**Pattern**: Single payment >10× median for that account

**Indicators**:
- Unusually large payment
- Possible account compromise, withdrawal, or accident

**Example**:
```
Median payment for account: 10 XLM
Large transfer: 150 XLM to unknown address
```

**Next steps**:
- Did you authorize this transfer?
- Recipient address recognized?
- Check if account was compromised

---

## Responsible Findings

### Language Matters

Remember: **Findings are indicators, not proof.**

✅ Acceptable:
- "Pattern consistent with payment burst detected"
- "Potentially unusual account fanout detected"
- "Evidence suggests possible dusting activity"

❌ Avoid:
- "Attacker detected"
- "Scammer confirmed"
- "Malicious activity proven"

### Context is King

A single finding doesn't mean guilt:

**Payment burst**: Could be legitimate airdrop, payout processor, bounty distribution

**Dusting**: Could be test transactions, faucet, educational platform

**Large transfer**: Could be intentional withdrawal, investment, business payment

Always investigate further before concluding.

---

## Example: Investigating Account Activity

### Scenario

You're investigating `GDEM...AAAA` and found a **payment burst** finding.

### Investigation Steps

1. **Dashboard**: 35 payments in 4 minutes, severity=medium
2. **Click finding**: Go to Investigation tab
3. **Graph**: See GDEM...AAAA (red node) connected to 35 recipient addresses
4. **Timeline**: Watch 35 payments appear in <5 min
5. **Evidence**: Table shows all 35 transactions
6. **Check recipients**: 
   - Are they known addresses?
   - Do they appear in Stellar community?
7. **Context**:
   - Is there an announced airdrop?
   - Is this a known payment processor?
8. **Conclusion**: Legitimate activity or suspicious?

---

## Linking to External Tools

Poltergeist automatically creates links to **Stellar.Expert** for each transaction:

**Click TxHash** in evidence table → Opens StellarExpert testnet/mainnet explorer → View full transaction details

---

## Tips & Tricks

### Large Accounts

If an account has >1,000 operations:
- Poltergeist analyzes the **most recent 1,000**
- Older history not included
- Recommendation: Manually check for older suspicious patterns

### Private Accounts

Stellar has **no private accounts**:
- All transactions are public
- Anyone can query any address
- No auth required

### Unknown Addresses

If you find an address you don't recognize:
1. Copy address
2. Paste into Stellar.Expert
3. Check activity, balance, trustlines
4. See if it appears in GitHub, Stellar Hub, or community channels

---

## Troubleshooting

### "Account not found"
- Check address format (G... or M..., 56 chars)
- Verify network (testnet or mainnet)
- Try on [Stellar.Expert](https://stellar.expert/explorer) to confirm address exists

### "Horizon API timeout"
- Stellar API may be temporarily slow
- Try again in a few seconds
- Check [Stellar Status](https://stellar.statuspage.io/) page

### "No findings"
- Account may have no suspicious patterns
- Review Protocol Mechanics to understand thresholds
- Try a demo scenario to verify app works

### Timestamps in UTC?
- Yes, all timestamps are **UTC (Zulu time)**
- Compare with your logs using UTC

---

## Next Steps

👉 [Understanding detection rules →](02-protocol-mechanics.md)  
👉 [Upload network logs →](04-user-guide-logs.md)  
👉 [Anchor your report on-chain →](03-contract-reference.md)
