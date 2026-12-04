# User Guide: Upload Logs

Analyze network logs to detect suspicious patterns.

---

## Getting Started

### Step 1: Prepare Your Logs

Poltergeist accepts **CSV** or **JSON** formats only. Max file size: **10 MB**.

#### CSV Format

Create a CSV file with these columns (order doesn't matter):

```csv
timestamp,source_ip,destination_ip,port,protocol,bytes_transferred,status
2024-01-15T10:23:45Z,192.168.1.100,10.0.0.5,22,TCP,1024,failed
2024-01-15T10:24:12Z,192.168.1.100,10.0.0.5,22,TCP,512,failed
2024-01-15T10:25:03Z,192.168.1.100,10.0.0.5,80,TCP,2048,success
```

**Required columns**:
- `timestamp` - ISO8601 format (e.g., `2024-01-15T10:23:45Z`)
- `source_ip` - Source IP address
- `destination_ip` - Destination IP address
- `port` - TCP/UDP port number
- `protocol` - TCP, UDP, ICMP, etc.
- `bytes_transferred` - Integer bytes
- `status` - `success` or `failed`

**Optional**: Any additional columns are ignored.

#### JSON Format

Create a JSON array of objects:

```json
[
  {
    "timestamp": "2024-01-15T10:23:45Z",
    "source_ip": "192.168.1.100",
    "destination_ip": "10.0.0.5",
    "port": 22,
    "protocol": "TCP",
    "bytes_transferred": 1024,
    "status": "failed"
  },
  {
    "timestamp": "2024-01-15T10:24:12Z",
    "source_ip": "192.168.1.100",
    "destination_ip": "10.0.0.5",
    "port": 22,
    "protocol": "TCP",
    "bytes_transferred": 512,
    "status": "failed"
  }
]
```

**Rules**:
- Must be a JSON array
- Each object must have all required fields
- Timestamps in ISO8601 format

---

### Step 2: Upload to Poltergeist

1. Go to [poltergeist.vercel.app](https://poltergeist.vercel.app)
2. On the Landing page, find the **"Upload your logs"** section
3. Click the upload area or drag & drop your file
4. Wait for the **summoning** animation (2.6 seconds minimum)
5. You'll be redirected to the **Dashboard**

---

## Reading the Results

### Dashboard

The dashboard shows a high-level summary:

**KPIs** (Key Performance Indicators):
- **Total Events**: All log entries
- **Suspicious Events**: Events matching detection rules
- **Time Range**: First and last timestamp
- **Affected IPs**: Unique source + destination IPs involved
- **Severity**: Highest severity among all findings (high, medium, low)

**Findings List**:
Each finding shows:
- **Rule**: Which detection rule triggered (port_scan, brute_force, data_exfiltration)
- **Severity**: High/Medium/Low with colored badge
- **Confidence**: % likelihood (0-100)
- **Narrative**: Plain-English explanation
- **Evidence count**: How many log entries support this finding

---

### Investigation Tab

Click on any finding to explore it in detail.

#### Interactive Graph

**What it shows**:
- **Nodes**: IP addresses (suspicious ones shown as red "ghosts")
- **Edges**: Connections between IPs (thicker = more activity)
- **Hover**: Shows IP details, connection count, severity

**How to interact**:
- **Click node**: Select IP to see details
- **Drag node**: Move it around (layout adjusts)
- **Zoom**: Scroll wheel to zoom in/out
- **Pan**: Click & drag background to move view
- **Double-click**: Center view on a node

---

#### Timeline Replay

Watch the attack unfold chronologically:

1. **Play button**: Start replay from beginning
2. **Slider**: Jump to any point in time
3. **Speed**: 1x, 2x, 4x (or manual frame-by-frame)
4. **Events appear**: Each log entry shows with timestamp
5. **Connections highlight**: Watch IPs connect in order

**Keyboard shortcuts**:
- **Space**: Play/pause
- **Left/Right arrows**: Frame backward/forward
- **Home/End**: Jump to start/end

---

#### Details Panel

Shows deep information about the selected event or connection:

**Event details**:
```
Timestamp: 2024-01-15T10:23:45Z
Source IP: 192.168.1.100
Dest IP: 10.0.0.5
Port: 22
Protocol: TCP
Status: failed
Bytes: 1,024
```

**Copy button**: Copy IP address to clipboard

---

### Report Tab

Print or save a formal incident report:

**Contents**:
1. Executive summary (problem statement, severity)
2. KPI chart (events over time)
3. All findings (detailed narrative for each)
4. Evidence table (every matching log entry)
5. Network graph (high-res PNG)
6. Timeline (chronological breakdown)

**To print**:
1. Click "Report" tab
2. Click print button (or Ctrl+P / Cmd+P)
3. Select "Save as PDF" in print dialog
4. Adjust page breaks if needed
5. Save PDF

---

## Interpreting Findings

### Port Scan

**What it means**: Attacker is testing ports to find vulnerable services.

**Common ports**:
- 22 = SSH
- 80 = HTTP
- 443 = HTTPS
- 3389 = RDP
- 3306 = MySQL
- 5432 = PostgreSQL

**Next steps**:
1. Check firewall rules — are these ports exposed?
2. Review service logs on that IP
3. Check threat intelligence (IP reputation)
4. Consider blocking the source IP

---

### Brute Force

**What it means**: Attacker trying passwords (dictionary attack, credential stuffing, etc.).

**Common patterns**:
- Rapid failed login attempts
- Usually SSH (port 22) or RDP (port 3389)
- Same source, same destination, same port

**Next steps**:
1. Force password reset for affected accounts
2. Enable MFA (multi-factor authentication)
3. Implement rate limiting on login attempts
4. Add IP to firewall blocklist
5. Review successful logins before attack start time

---

### Data Exfiltration

**What it means**: Someone is copying large amounts of data out.

**Indicators**:
- 1GB+ in <1 hour
- Usually to external/untrusted IP
- May use known data exfil ports (443, 8080, etc.)

**Next steps**:
1. Isolate affected system(s) immediately
2. Preserve logs and disk images for forensics
3. Force password reset for compromised accounts
4. Scan for malware/backdoors
5. Notify legal/security if data was sensitive

---

## Example: Investigating a Port Scan

### Scenario
You uploaded a log file and found a port scan finding from `192.168.1.100` to `10.0.0.5`.

### Investigation Workflow

1. **Dashboard**: Scan rule triggered, severity=medium, 20+ ports, 8 minutes
2. **Click finding**: Redirect to Investigation tab
3. **Graph**: See node `192.168.1.100` highlighted in red (suspicious)
4. **Click node**: Shows all 23 connections to `10.0.0.5`
5. **Replay**: Watch ports scanned in real-time (22→80→443→3389→...)
6. **Evidence**: Table shows all 23 attempts
7. **Copy IP**: Right-click to copy `192.168.1.100`
8. **Check reputation**: Paste IP into [AbuseIPDB](https://www.abuseipdb.com/) or similar
9. **Report**: Export PDF with findings

### Conclusion
"Pattern consistent with network reconnaissance. Source IP `192.168.1.100` scanned 23 ports on `10.0.0.5` in 8 minutes. Recommend firewall rule to block this IP."

---

## Tips & Tricks

### Large Files

If your log file is >10MB:
1. Split into smaller chunks (by date range or source IP)
2. Upload each chunk separately
3. Compare findings across uploads

### Sensitive Logs

Poltergeist in mock mode (default) keeps data **entirely in your browser** — nothing sent to any server.

Before uploading real logs:
1. Redact PII (personal info, passwords, etc.)
2. Remove authentication tokens
3. Check privacy policy of Poltergeist backend (if using live mode)

### No Backend? Use Mock Mode

If you're offline or backend isn't ready:
1. Load `poltergeist.vercel.app`
2. Try demo scenarios (Port Scan, Brute Force, Data Exfil)
3. Upload your own logs (works in mock mode)
4. All analysis happens client-side

---

## Troubleshooting

### "Invalid CSV format"
- Check column names match spec
- Ensure timestamps are ISO8601 (`YYYY-MM-DDTHH:MM:SSZ`)
- Remove blank rows
- Use UTF-8 encoding

### "File too large"
- Split logs by date range or source IP
- Compress log file (.gzip)
- Trim old entries

### "No findings"
- Check if events match rule thresholds (≥20 ports for port_scan, ≥50 fails for brute force)
- Try a demo scenario to verify app works
- Review Protocol Mechanics to understand rules

### Timestamps appear wrong
- Check timezone is UTC
- Use ISO8601 format: `2024-01-15T10:23:45Z`
- Verify your logs aren't using a different timezone

---

## Next Steps

👉 [Query a Stellar account →](05-user-guide-stellar.md)  
👉 [Understanding detection rules →](02-protocol-mechanics.md)  
👉 [Anchor your report on-chain →](03-contract-reference.md)
