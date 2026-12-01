# Legal Source Verification Policy

1. **Primary Official Repositories**: Federal statutes reference `pakistancode.gov.pk` and Official Gazettes; provincial laws reference official provincial law portals (e.g., `sindhlaws.gov.pk`, `punjablaws.gov.pk`, `kpcode.kp.gov.pk`).
2. **Domain Allowlisting**: Unofficial blogs or non-allowlisted websites cannot be registered as authoritative legal sources.
3. **Human-in-the-Loop Publication**: Extracted documents enter `needs_review` and must be reviewed and explicitly approved by a `legal_reviewer` or `super_admin` before becoming `published`. Content editors cannot publish unilaterally.
4. **No Silent Inclusion of Unverified Material**: Draft, rejected, or re-verification-pending texts are excluded from normal RAG answers.
5. **Auditability**: Every status transition records actor, timestamp, previous state, and new state in `audit_logs`.
