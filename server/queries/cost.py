"""Cost & token usage SQL queries against chat_agent_events timing events."""

TOKEN_TIME_SERIES = """
SELECT
    DATE(created_at) AS date,
    SUM((payload_json->'usage'->>'prompt_tokens')::int) AS prompt_tokens,
    SUM((payload_json->'usage'->>'completion_tokens')::int) AS completion_tokens
FROM chat_agent_events
WHERE event_type = 'timing'
  AND created_at > NOW() - INTERVAL '30 days'
  AND payload_json->'usage' IS NOT NULL
GROUP BY DATE(created_at)
ORDER BY date;
"""

COST_PER_DAY = """
SELECT
    DATE(created_at) AS date,
    COUNT(*) AS turns,
    ROUND(SUM((payload_json->'usage'->>'estimated_cost_usd')::numeric)::numeric, 4) AS total_cost,
    ROUND(AVG((payload_json->'usage'->>'estimated_cost_usd')::numeric)::numeric, 6) AS avg_cost_per_turn,
    SUM((payload_json->'usage'->>'total_tokens')::int) AS total_tokens
FROM chat_agent_events
WHERE event_type = 'timing'
  AND created_at > NOW() - INTERVAL '30 days'
  AND payload_json->'usage' IS NOT NULL
GROUP BY DATE(created_at)
ORDER BY date DESC;
"""

CONTEXT_UTILIZATION = """
SELECT
    ROUND((payload_json->'usage'->>'context_utilization_pct')::numeric, 3) AS utilization
FROM chat_agent_events
WHERE event_type = 'timing'
  AND created_at > NOW() - INTERVAL '7 days'
  AND payload_json->'usage'->>'context_utilization_pct' IS NOT NULL
ORDER BY created_at DESC
LIMIT 1000;
"""

TOKENS_TODAY = """
SELECT
    COALESCE(SUM((payload_json->'usage'->>'total_tokens')::int), 0) AS tokens_today,
    ROUND(COALESCE(SUM((payload_json->'usage'->>'estimated_cost_usd')::numeric), 0)::numeric, 4) AS cost_today,
    ROUND(COALESCE(AVG((payload_json->'usage'->>'estimated_cost_usd')::numeric), 0)::numeric, 6) AS avg_cost_per_turn,
    ROUND(COALESCE(AVG((payload_json->'usage'->>'context_utilization_pct')::numeric), 0)::numeric, 3) AS avg_context_util
FROM chat_agent_events
WHERE event_type = 'timing'
  AND created_at > NOW() - INTERVAL '1 day'
  AND payload_json->'usage' IS NOT NULL;
"""
