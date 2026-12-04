import { RuleId } from "@/contract";

export const RULE_LABELS: Record<RuleId, string> = {
  // Log-based rules
  port_scan:          "Possible port scan",
  brute_force:        "Brute-force login attempts",
  data_exfiltration:  "Large outbound transfer",
  connection_burst:   "Connection burst",
  unusual_hour:       "Unusual-hour activity",
  // Stellar-based rules
  payment_burst:      "Payment burst",
  dusting:            "Possible dusting",
  account_fanout:     "Account fan-out",
  round_trip:         "Round-trip payments",
  large_transfer:     "Unusually large transfer",
};
