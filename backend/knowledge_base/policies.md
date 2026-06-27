# Company Policies

## Work From Home (WFH)
We offer a hybrid work model. Employees are allowed **3 days/week** of Work From Home, subject to manager approval and team alignment. Tuesdays and Thursdays are mandatory office days.

## Security Policy
Security is paramount at [Company Name].
- **Mandatory 2FA:** Two-Factor Authentication is strictly required for all internal tools, GitHub, and AWS access.
- **Production VPN:** Access to production infrastructure is restricted behind the corporate VPN.
- **No Credentials in Code:** Hardcoding secrets or credentials in source code is a fireable offense. Always use environment variables or our centralized secret manager.

## Incident Escalation Policy
In the event of a critical system failure or security breach:
1. Notify the on-call engineer via PagerDuty.
2. Open an incident channel in Slack (`#inc-<date>-<issue>`).
3. If not resolved within 30 minutes, escalate to the Engineering Manager.
4. If impacting customer data or system-wide outage, immediately alert the CTO.
