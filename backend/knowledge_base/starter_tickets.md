# Starter Tickets

## TC-101: Update User Login Validation Message
- **Description:** Our current login error message is too generic. It should specify if the issue is a wrong password or unimplemented account.
- **Acceptance Criteria:** Error message distinctly states "Invalid credentials" or "Account locked". All auth tests pass.
- **Estimated Hours:** 3
- **Difficulty:** Low

## TC-102: Implement Redis Caching on `/api/v1/plans`
- **Description:** The subscription plans endpoint is hitting PostgreSQL too frequently. Wrap the query in a Redis cache block with a 1-hour TTL.
- **Acceptance Criteria:** Response times under 50ms. Cache invalidates correctly on plan updates.
- **Estimated Hours:** 6
- **Difficulty:** Medium

## TC-103: Responsive Fix for Dashboard Sidebar
- **Description:** The sidebar overlaps with the main content area on tablets (768px - 1024px).
- **Acceptance Criteria:** Sidebar correctly collapses or resizes dynamically via CSS media queries.
- **Estimated Hours:** 4
- **Difficulty:** Low

## TC-104: Add Log Retention Policy in K8s Fluentd Config
- **Description:** Fluentd is accumulating logs indefinitely. Configure a log rotation and retention policy (14 days) before archiving to S3.
- **Acceptance Criteria:** Fluentd daemonset updated. Verified rotation after simulated volume limit.
- **Estimated Hours:** 8
- **Difficulty:** High

## TC-105: Refactor Notification Service payload parser
- **Description:** The email parser script in `notification-service` uses an outdated syntax and lacks type checking.
- **Acceptance Criteria:** Code rewritten using ES6 standards and JSDoc applied. Unit test coverage maintained at >90%.
- **Estimated Hours:** 5
- **Difficulty:** Medium
