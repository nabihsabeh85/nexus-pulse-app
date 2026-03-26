"""Adoption & engagement SQL queries against chat_agent_events."""

WEEKLY_ACTIVE_USERS = """
SELECT COUNT(DISTINCT turn_id) AS wau
FROM chat_agent_events
WHERE event_type = 'timing'
  AND created_at > NOW() - INTERVAL '7 days';
"""

MONTHLY_ACTIVE_USERS = """
SELECT COUNT(DISTINCT turn_id) AS mau
FROM chat_agent_events
WHERE event_type = 'timing'
  AND created_at > NOW() - INTERVAL '30 days';
"""

TOTAL_QUERIES = """
SELECT COUNT(*) AS total
FROM chat_agent_events
WHERE event_type = 'timing'
  AND created_at > NOW() - INTERVAL '30 days';
"""

QUERIES_PER_USER = """
SELECT
    ROUND(COUNT(*)::numeric / NULLIF(COUNT(DISTINCT turn_id), 0), 1) AS queries_per_user
FROM chat_agent_events
WHERE event_type = 'timing'
  AND created_at > NOW() - INTERVAL '30 days';
"""

QUERY_TREND = """
SELECT
    DATE(created_at) AS date,
    COUNT(*) AS count
FROM chat_agent_events
WHERE event_type = 'timing'
  AND created_at > NOW() - INTERVAL '30 days'
GROUP BY DATE(created_at)
ORDER BY date;
"""

AVG_RESPONSE_TIME = """
SELECT
    ROUND(AVG((payload_json->>'total_ms')::numeric), 1) AS avg_ms
FROM chat_agent_events
WHERE event_type = 'timing'
  AND created_at > NOW() - INTERVAL '30 days'
  AND payload_json->>'total_ms' IS NOT NULL;
"""
