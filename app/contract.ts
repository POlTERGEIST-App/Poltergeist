export type Severity = 'high' | 'medium' | 'low'

export type RuleId = 'port_scan' | 'brute_force' | 'data_exfiltration' | 'connection_burst' | 'unusual_hour'

export type ScenarioName = 'brute_force' | 'port_scan' | 'data_exfiltration'

export interface EvidenceRow {
  time: string
  src: string
  dst: string
  port: number
  status: 'ok' | 'failed' | 'blocked'
  bytes?: number
}

export interface Finding {
  id: string
  rule: RuleId
  severity: Severity
  ips: string[]
  observed: number
  threshold: number
  timeRange: [string, string] // ISO 8601 UTC
  reason: string // one-line "why flagged"
  narrative: string // plain-language story
  evidence: EvidenceRow[] // first N rows only
  evidenceTotal: number // total matching rows
}

export interface GraphNode {
  id: string
  flagged: boolean
  firstSeen: string
}

export interface GraphEdge {
  id: string
  source: string
  target: string
  count: number
  flagged: boolean
  firstSeen: string
}

export interface TimelineEvent {
  t: string
  ip: string
  findingId: string
}

export interface ActivityBucket {
  t: string
  normal: number
  flagged: number
}

export interface AnalysisSummary {
  totalEvents: number
  flaggedEvents: number
  uniqueIps: number
  severity: Record<Severity, number>
  startTime: string
  endTime: string
}

export interface AnalysisResult {
  scenario: ScenarioName | 'upload'
  fileName?: string
  generatedAt: string
  summary: AnalysisSummary
  findings: Finding[]
  graph: { nodes: GraphNode[]; edges: GraphEdge[] }
  timeline: TimelineEvent[]
  activity: ActivityBucket[]
}

export type ApiErrorCode = 'NETWORK' | 'TIMEOUT' | 'INVALID_FILE' | 'SERVER' | 'INVALID_RESPONSE'

export class ApiError extends Error {
  code: ApiErrorCode
  detail?: string

  constructor(code: ApiErrorCode, message: string, detail?: string) {
    super(message)
    this.code = code
    this.detail = detail
    this.name = 'ApiError'
  }
}

export const LOG_SCHEMA_DOC = `
# Supported Log Format

## CSV Format
Expected columns (order flexible): \`timestamp,src_ip,dst_ip,dst_port,protocol,status,bytes\`

Example:
\`\`\`
timestamp,src_ip,dst_ip,dst_port,protocol,status,bytes
2026-11-26T02:14:00Z,10.0.0.5,192.168.1.1,22,tcp,failed,0
2026-11-26T02:14:05Z,10.0.0.5,192.168.1.1,22,tcp,failed,0
2026-11-26T02:14:10Z,10.0.0.5,192.168.1.2,443,tcp,ok,1024
\`\`\`

## JSON Format
Array of objects with the same fields:

\`\`\`json
[
  { "timestamp": "2026-11-26T02:14:00Z", "src_ip": "10.0.0.5", "dst_ip": "192.168.1.1", "dst_port": 22, "protocol": "tcp", "status": "failed", "bytes": 0 },
  { "timestamp": "2026-11-26T02:14:05Z", "src_ip": "10.0.0.5", "dst_ip": "192.168.1.1", "dst_port": 22, "protocol": "tcp", "status": "failed", "bytes": 0 }
]
\`\`\`

## Field Reference
- **timestamp**: ISO 8601 format, UTC (e.g., 2026-11-26T02:14:00Z)
- **src_ip**: Source IPv4 address
- **dst_ip**: Destination IPv4 address
- **dst_port**: Destination port (1-65535)
- **protocol**: Protocol name (tcp, udp, etc.)
- **status**: One of \`ok\`, \`failed\`, \`blocked\`
- **bytes**: Data transferred (optional)

## Constraints
- File size: max 10 MB
- Supported formats: .csv, .json
- Must have at least one record
`
