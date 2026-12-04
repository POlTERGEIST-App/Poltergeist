# Protocol Mechanics

Understanding how Poltergeist detects suspicious patterns.

---

## Detection Rules

### Network Log Rules

#### Port Scan
**Indicator**: Automated reconnaissance across multiple ports.

| Metric | Threshold |
|--------|-----------|
| Unique ports | ≥ 20 |
| Time window | < 10 minutes |
| Source IP | Single |
| Destination IP | Single |

**Example**:
```
192.168.1.100 → 10.0.0.5:22 (failed)
192.168.1.100 → 10.0.0.5:80 (failed)
192.168.1.100 → 10.0.0.5:443 (failed)
... [20 total ports scanned]
```

**What it means**: An attacker is systematically checking open ports to find services to attack.

**False positives**: Port scanners used for legitimate security audits, vulnerability assessments.

---

#### Brute Force
**Indicator**: Repeated failed authentication attempts.

| Metric | Threshold |
|--------|-----------|
| Failed attempts | ≥ 50 |
| Ports | SSH (22), RDP (3389), FTP (21) |
| Time window | < 1 hour |
| Source IP | Single |
| Destination IP | Single |

**Example**:
```
192.168.1.100 → 10.0.0.5:22 status=failed (attempt 1)
192.168.1.100 → 10.0.0.5:22 status=failed (attempt 2)
... [50+ failed attempts in 45 minutes]
```

**What it means**: An attacker is trying to guess credentials (password spraying, dictionary attacks).

**False positives**: User typing wrong password repeatedly, misconfigured credentials, password manager testing connections.

---

#### Data Exfiltration
**Indicator**: Large data transfer to external IP.

| Metric | Threshold |
|--------|-----------|
| Bytes transferred | ≥ 1 GB |
| Source IP | Internal (10.x.x.x, 172.16.x.x, 192.168.x.x) |
| Destination IP | External |
| Time window | < 1 hour |

**Example**:
```
10.1.1.50 → 203.0.113.42 : 1,247,483,648 bytes in 42 minutes
```

**What it means**: Someone is copying large amounts of data out of the network.

**False positives**: Legitimate backups, cloud uploads, software downloads, data migrations.

---

### Stellar Account Rules

#### Payment Burst
**Indicator**: Rapid payment distribution.

| Metric | Threshold |
|--------|-----------|
| Payments | ≥ 30 |
| Time window | 5 minutes |
| Account | Single source |

**Example**:
```
GDEM...AAAA sends 1 XLM to GDEM...BBBB (10:00:01)
GDEM...AAAA sends 1 XLM to GDEM...CCCC (10:00:05)
GDEM...AAAA sends 1 XLM to GDEM...DDDD (10:00:12)
... [30 payments in 5 minutes]
```

**What it means**: Potential spam, automated distribution, or account compromise.

**False positives**: Legitimate payouts, bounty distributions, airdrop execution.

---

#### Dusting
**Indicator**: Sending tiny amounts to many recipients (phishing prep).

| Metric | Threshold |
|--------|-----------|
| Recipients | ≥ 20 unique |
| Amount per payment | < 1 XLM or < 0.1 of asset |
| Time window | 1 hour |
| Account | Single source |

**Example**:
```
GDEM...AAAA sends 0.0001 XLM to GDEM...XXXX (10:00:00)
GDEM...AAAA sends 0.0001 XLM to GDEM...YYYY (10:05:00)
... [20+ recipients getting < 1 XLM each]
```

**What it means**: Dusting attack (phishing prep) or account enumeration.

**False positives**: Legitimate microtransactions, test transactions, faucet distributions.

---

#### Account Fanout
**Indicator**: Rapid account creation.

| Metric | Threshold |
|--------|-----------|
| create_account ops | ≥ 10 |
| Time window | 1 hour |
| Account | Single source |

**Example**:
```
GDEM...AAAA creates account GDEM...NEW1 (10:00:00)
GDEM...AAAA creates account GDEM...NEW2 (10:05:00)
... [10+ new accounts created]
```

**What it means**: Account farming, sybil attacks, or botnet activity.

**False positives**: Legitimate onboarding, test suite execution, airdrop participation.

---

#### Round Trip
**Indicator**: Circular payment flow (A→B→A pattern).

| Metric | Threshold |
|--------|-----------|
| Cycles | ≥ 5 |
| Pattern | A pays B, B pays A |
| Time window | 1 hour |

**Example**:
```
GDEM...AAAA sends 100 XLM to GDEM...BBBB (10:00:00)
GDEM...BBBB sends 90 XLM to GDEM...AAAA (10:02:00)
... [5+ round trips detected]
```

**What it means**: Potential money laundering, wash trading, or value pump.

**False positives**: Legitimate peer-to-peer transactions, escrow patterns, settlement cycles.

---

#### Large Transfer
**Indicator**: Unusually large single payment.

| Metric | Threshold |
|--------|-----------|
| Amount | > 10× median payment for account |
| Comparison | Against that account's historical payments |

**Example**:
```
Account median payment: 10 XLM
Large transfer detected: 150 XLM to unknown recipient
```

**What it means**: Potential account compromise, significant withdrawal, or accidental overpayment.

**False positives**: Legitimate large withdrawals, investment transfers, business payments.

---

## Severity Classification

Findings are rated by confidence and potential impact:

### HIGH (Severity 3)
- High confidence in pattern
- Potential for significant damage
- Immediate investigation recommended

**Examples**: 100+ failed login attempts, >10GB exfiltration, 50+ payment burst

### MEDIUM (Severity 2)
- Moderate confidence or moderate impact
- Investigation recommended
- Could be legitimate activity

**Examples**: 25 failed attempts, 2GB exfiltration, 20 payment burst

### LOW (Severity 1)
- Low confidence or low impact
- May warrant follow-up
- Likely legitimate activity

**Examples**: 10 failed attempts, 500MB exfiltration, 5 payment burst

---

## Evidence Structure

Each finding includes detailed evidence rows showing the individual events that triggered the rule:

```json
{
  "timestamp": "2024-01-15T10:23:45Z",
  "source": "192.168.1.100",           // Source IP or Stellar address
  "destination": "10.0.0.5",           // Destination IP or Stellar address
  "port": 22,                          // Network port (logs only)
  "action": "payment",                 // Stellar operation type
  "asset": "XLM",                      // Stellar asset (logs only)
  "amount": "10.0000000",              // Payment amount (Stellar only)
  "txHash": "abc123...",               // Transaction hash (Stellar only)
  "status": "failed"                   // success or failed
}
```

---

## Important Notes

### Indicators, Not Certainty
Poltergeist findings are **indicators of suspicious patterns**, not proof of attacks or wrongdoing.

Responsible language:
- ✅ "Pattern consistent with brute force attacks"
- ✅ "Potentially unusual payment distribution"
- ❌ "Attacker confirmed"
- ❌ "Malicious activity detected"

### Context Matters
A single finding doesn't prove malice. Consider:
- **Business context**: Is this a payment processor? A fintech platform? A game?
- **Temporal context**: Was this during an announced airdrop or migration?
- **Account history**: Is this new behavior or consistent with the account's past?
- **Volume**: Are 5 failed logins concerning vs. 500?

### False Positive Rate
Poltergeist will generate false positives. That's normal. Use the tool to:
1. Surface suspicious patterns quickly
2. Prioritize which accounts to investigate
3. Learn about attack signatures
4. Document security analysis

Not to:
- Make definitive accusations
- Take action against accounts
- Determine guilt or innocence

---

## Next Steps

👉 [Upload a log file →](04-user-guide-logs.md)  
👉 [Query a Stellar account →](05-user-guide-stellar.md)  
👉 [View the interactive graph →](04-user-guide-logs.md)
