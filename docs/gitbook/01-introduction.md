# Introduction

**Find the ghost in your network.** Poltergeist is a defensive forensics tool for analyzing Stellar transaction logs and account histories.

---

## What is Poltergeist?

Poltergeist helps security researchers, DApp developers, compliance teams, and educators investigate suspicious patterns in network traffic and on-chain Stellar activity.

Upload CSV/JSON logs or query Stellar accounts via Horizon, receive AI-analyzed findings, visualize suspicious activity in an interactive graph, replay attack timelines, and generate printable incident reports.

---

## The Problem

**Network security analysis is tedious and error-prone.** Security teams manually sift through thousands of log entries, missing subtle attack patterns. Stellar's public blockchain provides transparency, but no native tools exist to identify suspicious on-chain behavior.

Traditional approaches:
- **Manual log analysis**: Time-consuming, prone to human error
- **Generic SIEM tools**: Expensive, complex, not blockchain-aware
- **Ethereum-focused forensics**: Mature ecosystem (Etherscan, Dune, Nansen) but nothing comparable for Stellar

**The gap**: Stellar developers and security researchers lack accessible tools to:
- Detect port scans, brute force attempts, and data exfiltration in network logs
- Identify payment bursts, dusting attacks, and account fanout patterns on-chain
- Learn blockchain forensics through hands-on investigation
- Document security findings with verifiable, timestamped records

---

## How Poltergeist Works

### 1. **Upload or Query**
- **Upload logs**: Drag & drop CSV/JSON files (network logs, firewall logs, server logs)
- **Query Stellar accounts**: Enter a G… address to analyze on-chain activity via Horizon API (read-only, no keys needed)

### 2. **AI Detection**
Poltergeist applies 10 detection rules:

**Network log rules:**
- **Port scan**: ≥20 unique ports accessed in <10 min
- **Brute force**: ≥50 failed auth attempts (SSH/RDP/FTP) in <1 hour
- **Data exfiltration**: ≥1GB transferred to external IP in <1 hour

**Stellar account rules:**
- **Payment burst**: ≥30 payments in 5 minutes
- **Dusting**: ≥20 tiny payments (<1 XLM) to unique recipients in 1 hour
- **Account fanout**: ≥10 `create_account` operations in 1 hour
- **Round trip**: ≥5 A→B→A payment cycles in 1 hour
- **Large transfer**: Single payment >10× median for that account

### 3. **Visualize**
- **Dashboard**: KPI summary, severity distribution, findings list
- **Interactive graph**: Suspicious IPs/accounts appear as "ghosts" with connection mapping
- **Timeline replay**: Watch attacks unfold chronologically with narrative

### 4. **Report**
- **Printable report**: Export investigation findings for documentation
- **On-chain anchoring**: Store SHA-256 hash + metadata on Stellar for immutable audit trails (requires Freighter wallet)

---

## Key Features

✅ **Defensive framing**: Findings are indicators, not confirmed attacks  
✅ **Educational value**: Learn blockchain forensics through hands-on investigation  
✅ **Fully client-side**: No data leaves your browser in mock mode  
✅ **Open source**: Apache-2.0 license, contribute on GitHub  
✅ **Stellar-native**: Read-only Horizon API, Soroban smart contract for anchoring  
✅ **Multi-source analysis**: Network logs OR Stellar accounts  

---

## Who Uses Poltergeist?

### 🔍 Security Researchers
Study on-chain attack signatures, build threat intelligence, share findings with the community.

### 🛡️ DApp Developers
Debug unusual transaction behavior, investigate flagged accounts, monitor for abuse.

### 📊 Compliance Teams
Investigate flagged accounts, generate verifiable reports for audits, document security incidents.

### 🎓 Educators
Teach blockchain forensics, demonstrate attack patterns, build hands-on learning exercises.

---

## Project Status

- **Version**: v0.1.0 (Initial release, testnet-only)
- **Frontend**: React 18 + TypeScript, 142 tests passing
- **Contract**: Deployed to Stellar testnet, 12 tests passing, unaudited
- **Backend**: In development (FastAPI, detection rules, Horizon integration)
- **License**: Apache-2.0
- **Drips Wave**: Approved for Stellar Wave Program

---

## Responsible Use

⚠️ **Poltergeist is a defensive analysis tool.** All findings are indicators, not confirmed attacks. This software has not been audited. Use at your own risk. Always verify findings with additional sources before taking action.

**Ethics**:
- Poltergeist does NOT perform active network scanning (passive analysis only)
- Poltergeist does NOT access private keys or seed phrases (read-only Horizon API)
- Poltergeist does NOT store or transmit user data in mock mode

---

## Quick Links

- **Live App**: [poltergeist.vercel.app](https://poltergeist.vercel.app)
- **GitHub (Core)**: [Poltergeist-Team/poltergeist](https://github.com/Poltergeist-Team/poltergeist)
- **GitHub (Contract)**: [Poltergeist-Team/Poltergeist-contract](https://github.com/Poltergeist-Team/Poltergeist-contract)
- **Contract Explorer**: [StellarExpert](https://stellar.expert/explorer/testnet/contract/CA4KQZEIMYEUXLSA25C27KX7ROVZKK5BSWXY6UYFJ7KQOFQKBC7MBK6R)
- **Maintainer**: [@k-deejah](https://github.com/k-deejah) (Telegram: @kdeejah)

---

## Next Steps

👉 [Learn about detection rules →](02-protocol-mechanics.md)  
👉 [Upload your first log →](04-user-guide-logs.md)  
👉 [Query a Stellar account →](05-user-guide-stellar.md)
