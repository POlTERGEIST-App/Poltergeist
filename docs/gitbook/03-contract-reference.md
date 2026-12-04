# Smart Contract Reference

The Poltergeist smart contract provides immutable on-chain anchoring for investigation reports.

---

## Overview

**Repository**: [Poltergeist-Team/Poltergeist-contract](https://github.com/Poltergeist-Team/Poltergeist-contract)  
**Language**: Rust (Soroban SDK)  
**Network**: Stellar (Testnet deployed, unaudited)  
**Contract ID (Testnet)**: `CA4KQZEIMYEUXLSA25C27KX7ROVZKK5BSWXY6UYFJ7KQOFQKBC7MBK6R`

---

## Why On-Chain Anchoring?

After completing an investigation in Poltergeist, analysts can optionally store a permanent, verifiable record on the Stellar blockchain:

✅ **Immutable**: SHA-256 hash + metadata stored forever  
✅ **Timestamped**: Ledger timestamp proves when investigation occurred  
✅ **Auditable**: Public record of which analyst created the report  
✅ **Verifiable**: Proof that report contents match the stored hash  
✅ **Decentralized**: No intermediary required (trustless)  

---

## Functions

### `anchor()`

**Anchor a new report hash on-chain.**

```rust
anchor(
  analyst: Address,         // Caller's address (must have auth)
  hash: BytesN<32>,         // SHA-256 hash of report JSON
  severity: u32,            // 1=low, 2=medium, 3=high
  findings: u32,            // Total count of findings
  scenario: Symbol          // "upload", "port_scan", "stellar_account", etc.
) -> Result<ReportRecord, AnchorError>
```

**Parameters**:
- **analyst**: Your Stellar address (Freighter wallet signs this)
- **hash**: SHA-256 hash of your report JSON (256 bits = 32 bytes)
- **severity**: Integer 1–3 (representing low/medium/high)
- **findings**: How many findings are in the report
- **scenario**: String tag for report type ("upload", "port_scan", "stellar_account", etc.)

**Returns**: `ReportRecord` struct (see below) or error code

**Example**:
```json
{
  "analyst": "GDEM...AAAA",
  "hash": "abc123def456...",
  "severity": 3,
  "findings": 42,
  "anchored_at": 1705334625,
  "scenario": "port_scan"
}
```

**Error Codes**:
- `1` - `AlreadyAnchored`: Hash already stored (duplicate prevention)
- `2` - `InvalidSeverity`: Severity not 1, 2, or 3
- `3` - `InvalidFindingsCount`: Findings = 0 (must be > 0)

**Auth**: ✅ **Required** — Freighter wallet must sign

**Cost**: ~1,000–2,000 stroops (< $0.01 USD)

---

### `get_report()`

**Retrieve an anchored report by hash.**

```rust
get_report(hash: BytesN<32>) -> Option<ReportRecord>
```

**Parameters**:
- **hash**: SHA-256 hash to look up

**Returns**: 
- `Some(ReportRecord)` if found
- `None` if not found

**Example**:
```json
{
  "analyst": "GDEM...AAAA",
  "hash": "abc123def456...",
  "severity": 3,
  "findings": 42,
  "anchored_at": 1705334625,
  "scenario": "port_scan"
}
```

**Auth**: ❌ **Not required** — Public read

**Use case**: Verify that a report was anchored at a specific time, check analyst credibility

---

### `get_analyst_count()`

**Get reputation: how many reports an analyst has anchored.**

```rust
get_analyst_count(analyst: Address) -> u32
```

**Parameters**:
- **analyst**: Stellar address to look up

**Returns**: Integer count (0 if analyst has never anchored)

**Example**:
```
GDEM...AAAA has anchored 42 reports
```

**Auth**: ❌ **Not required** — Public read

**Use case**: Build analyst reputation, trust scores, contributor badges

---

## ReportRecord Structure

```json
{
  "analyst": "GDEM...AAAA",          // Analyst's Stellar address
  "hash": "abc123def456...",         // SHA-256 hash of report
  "severity": 3,                     // 1=low, 2=medium, 3=high
  "findings": 42,                    // Total findings count
  "anchored_at": 1705334625,         // Unix timestamp
  "scenario": "port_scan"            // Report type
}
```

**Fields**:
- **analyst** (Address): Analyst who anchored the report
- **hash** (BytesN<32>): SHA-256 of report JSON (256-bit hash)
- **severity** (u32): 1, 2, or 3 (low, medium, high)
- **findings** (u32): Count of findings in the report
- **anchored_at** (u64): Unix timestamp (seconds since epoch)
- **scenario** (Symbol): Type of analysis (upload, port_scan, brute_force, data_exfiltration, stellar_account, stellar_demo)

---

## Error Codes

| Code | Error | Meaning |
|------|-------|---------|
| 1 | `AlreadyAnchored` | Report hash already exists; duplicates prevented |
| 2 | `InvalidSeverity` | Severity must be 1, 2, or 3 |
| 3 | `InvalidFindingsCount` | Findings must be > 0 |

---

## Events

The contract emits an `anchor` event every time a report is anchored:

```json
{
  "topic": ["anchor", "GDEM...AAAA"],
  "data": {
    "analyst": "GDEM...AAAA",
    "hash": "abc123def456...",
    "severity": 3,
    "findings": 42,
    "anchored_at": 1705334625,
    "scenario": "port_scan"
  }
}
```

Events are indexed by off-chain systems (indexers, bots) to track all anchored reports across time.

---

## Storage

### Persistent Storage (Long-lived)
- **Key**: Report hash (BytesN<32>)
- **Value**: ReportRecord
- **TTL**: 5,184,000 ledgers (~1 year)
- **Cost**: Analyst pays for storage (via reserve requirement)

### Instance Storage
- **Key**: Analyst address
- **Value**: Report count (u32)
- **TTL**: 5,184,000 ledgers (~1 year)
- **Cost**: Contract pays (included in deployment)

---

## How to Use

### From Poltergeist Frontend

1. Complete an investigation
2. Click "Anchor Report" button on Report page
3. Freighter wallet prompts for signature
4. Report hash + metadata submitted to contract
5. Transaction hash displayed (link to StellarExpert)

**Frontend handles**:
- SHA-256 hashing of report JSON
- Freighter wallet integration
- Transaction submission

### From Command Line (Advanced)

```bash
# View report on-chain
stellar contract invoke \
  --id CA4KQZEIMYEUXLSA25C27KX7ROVZKK5BSWXY6UYFJ7KQOFQKBC7MBK6R \
  --source my-account \
  --network testnet \
  -- \
  get_report \
  --hash abc123def456...

# Check analyst reputation
stellar contract invoke \
  --id CA4KQZEIMYEUXLSA25C27KX7ROVZKK5BSWXY6UYFJ7KQOFQKBC7MBK6R \
  --source my-account \
  --network testnet \
  -- \
  get_analyst_count \
  --analyst GDEM...AAAA
```

---

## Verification

### Verify Report Hash Matches

1. Download anchored report from Poltergeist
2. Calculate SHA-256 of report JSON (sorted keys, no whitespace)
3. Query contract with `get_report(hash)`
4. Compare returned `anchored_at` timestamp

---

## Important Limitations (v0.1.0)

⚠️ **Testnet only**: Not deployed to mainnet (awaiting audit)

⚠️ **Unaudited**: Contract has NOT been professionally audited

⚠️ **No upgrade path**: Smart contract is immutable (redeploy for breaking changes)

⚠️ **Hash only**: Full report content not stored on-chain (too expensive); only SHA-256 hash stored

⚠️ **TTL expiry**: Reports expire after ~1 year; can re-anchor to extend

---

## Explorer

View contract on StellarExpert:

🔗 [StellarExpert (Testnet)](https://stellar.expert/explorer/testnet/contract/CA4KQZEIMYEUXLSA25C27KX7ROVZKK5BSWXY6UYFJ7KQOFQKBC7MBK6R)

View recent anchored reports, events, and storage on-chain.

---

## Next Steps

👉 [User Guide: Upload Logs →](04-user-guide-logs.md)  
👉 [User Guide: Query Stellar →](05-user-guide-stellar.md)  
👉 [Developer Guide →](06-developer-guide.md)
