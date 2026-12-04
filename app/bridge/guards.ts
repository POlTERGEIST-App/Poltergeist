import {
  AnalysisResult,
  ApiError,
  Severity,
  RuleId,
  ScenarioName,
} from "@/contract";

export { ApiError };

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && !isNaN(value);
}

function isArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isValidSeverity(value: unknown): value is Severity {
  return value === "high" || value === "medium" || value === "low";
}

const ALL_RULE_IDS: RuleId[] = [
  "port_scan",
  "brute_force",
  "data_exfiltration",
  "connection_burst",
  "unusual_hour",
  "payment_burst",
  "dusting",
  "account_fanout",
  "round_trip",
  "large_transfer",
];

function isValidRuleId(value: unknown): value is RuleId {
  return ALL_RULE_IDS.includes(value as RuleId);
}

const ALL_SCENARIOS: Array<ScenarioName | "upload"> = [
  "brute_force",
  "port_scan",
  "data_exfiltration",
  "stellar_account",
  "stellar_demo",
  "upload",
];

function isValidScenario(value: unknown): value is ScenarioName | "upload" {
  return ALL_SCENARIOS.includes(value as ScenarioName | "upload");
}

function isValidStatus(value: unknown): boolean {
  return value === "ok" || value === "failed" || value === "blocked";
}

function isISO8601(value: string): boolean {
  try {
    new Date(value);
    return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(value);
  } catch {
    return false;
  }
}

export function parseAnalysisResult(data: unknown): AnalysisResult {
  const errors: string[] = [];

  if (!isObject(data)) {
    throw new ApiError("INVALID_RESPONSE", "Response must be a JSON object");
  }

  // scenario
  if (!isValidScenario(data.scenario)) {
    errors.push(`Invalid or missing scenario: ${String(data.scenario)}`);
  }

  // generatedAt
  if (!isString(data.generatedAt) || !isISO8601(data.generatedAt)) {
    errors.push("generatedAt must be ISO 8601 string");
  }

  // summary
  if (!isObject(data.summary)) {
    errors.push("summary must be an object");
  } else {
    const s = data.summary as Record<string, unknown>;
    if (!isNumber(s.totalEvents)) errors.push("summary.totalEvents must be a number");
    if (!isNumber(s.flaggedEvents)) errors.push("summary.flaggedEvents must be a number");
    if (!isNumber(s.uniqueIps)) errors.push("summary.uniqueIps must be a number");
    if (!isObject(s.severity)) errors.push("summary.severity must be an object");
    if (!isString(s.startTime) || !isISO8601(s.startTime as string))
      errors.push("summary.startTime must be ISO 8601 string");
    if (!isString(s.endTime) || !isISO8601(s.endTime as string))
      errors.push("summary.endTime must be ISO 8601 string");
  }

  // findings
  if (!isArray(data.findings)) {
    errors.push("findings must be an array");
  } else {
    for (let i = 0; i < data.findings.length; i++) {
      const finding = data.findings[i];
      if (!isObject(finding)) { errors.push(`finding[${i}] must be an object`); continue; }

      if (!isString(finding.id))           errors.push(`finding[${i}].id must be a string`);
      if (!isValidRuleId(finding.rule))     errors.push(`finding[${i}].rule "${String(finding.rule)}" is not a valid RuleId`);
      if (!isValidSeverity(finding.severity)) errors.push(`finding[${i}].severity must be valid`);
      if (!isArray(finding.ips))            errors.push(`finding[${i}].ips must be an array`);
      if (!isNumber(finding.observed))      errors.push(`finding[${i}].observed must be a number`);
      if (!isNumber(finding.threshold))     errors.push(`finding[${i}].threshold must be a number`);
      if (!isString(finding.reason))        errors.push(`finding[${i}].reason must be a string`);
      if (!isString(finding.narrative))     errors.push(`finding[${i}].narrative must be a string`);
      if (!isNumber(finding.evidenceTotal)) errors.push(`finding[${i}].evidenceTotal must be a number`);

      if (isArray(finding.timeRange) && finding.timeRange.length === 2) {
        const [start, end] = finding.timeRange as unknown[];
        if (!isString(start) || !isISO8601(start))
          errors.push(`finding[${i}].timeRange[0] must be ISO 8601 string`);
        if (!isString(end) || !isISO8601(end))
          errors.push(`finding[${i}].timeRange[1] must be ISO 8601 string`);
      } else {
        errors.push(`finding[${i}].timeRange must be a 2-element array of ISO 8601 strings`);
      }

      if (isArray(finding.evidence)) {
        for (let j = 0; j < finding.evidence.length; j++) {
          const ev = finding.evidence[j];
          if (isObject(ev)) {
            if (!isString(ev.time))   errors.push(`finding[${i}].evidence[${j}].time must be a string`);
            if (!isString(ev.src))    errors.push(`finding[${i}].evidence[${j}].src must be a string`);
            if (!isString(ev.dst))    errors.push(`finding[${i}].evidence[${j}].dst must be a string`);
            // port is now optional — only validate if present
            if (ev.port !== undefined && !isNumber(ev.port))
              errors.push(`finding[${i}].evidence[${j}].port must be a number when present`);
            if (!isValidStatus(ev.status))
              errors.push(`finding[${i}].evidence[${j}].status must be ok|failed|blocked`);
          }
        }
      }
    }
  }

  // graph — edges must reference existing nodes
  if (!isObject(data.graph)) {
    errors.push("graph must be an object");
  } else {
    const graph = data.graph as Record<string, unknown>;
    const nodeIds = new Set<string>();

    if (isArray(graph.nodes)) {
      for (const node of graph.nodes) {
        if (isObject(node) && isString(node.id)) nodeIds.add(node.id);
      }
    } else {
      errors.push("graph.nodes must be an array");
    }

    if (isArray(graph.edges)) {
      for (let i = 0; i < graph.edges.length; i++) {
        const edge = graph.edges[i];
        if (isObject(edge)) {
          if (!isString(edge.source) || !nodeIds.has(edge.source))
            errors.push(`graph.edges[${i}].source must reference an existing node`);
          if (!isString(edge.target) || !nodeIds.has(edge.target))
            errors.push(`graph.edges[${i}].target must reference an existing node`);
        } else {
          errors.push(`graph.edges[${i}] must be an object`);
        }
      }
    } else {
      errors.push("graph.edges must be an array");
    }
  }

  if (!isArray(data.timeline))  errors.push("timeline must be an array");
  if (!isArray(data.activity))  errors.push("activity must be an array");

  // source is optional — if present, validate kind
  if (data.source !== undefined) {
    if (!isObject(data.source)) {
      errors.push("source must be an object when present");
    } else {
      const src = data.source as Record<string, unknown>;
      if (src.kind !== "log" && src.kind !== "stellar")
        errors.push('source.kind must be "log" or "stellar"');
      if (src.kind === "stellar" && src.network !== undefined) {
        if (src.network !== "testnet" && src.network !== "mainnet")
          errors.push('source.network must be "testnet" or "mainnet" when present');
      }
    }
  }

  if (errors.length > 0) {
    throw new ApiError(
      "INVALID_RESPONSE",
      "Response validation failed",
      errors.join("; "),
    );
  }

  return data as unknown as AnalysisResult;
}
