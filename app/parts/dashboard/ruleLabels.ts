import { RuleId } from "@/contract";

export const RULE_LABELS: Record<RuleId, string> = {
  port_scan: "Possible port scan",
  brute_force: "Brute-force login attempts",
  data_exfiltration: "Large outbound transfer",
  connection_burst: "Connection burst",
  unusual_hour: "Unusual-hour activity",
};
