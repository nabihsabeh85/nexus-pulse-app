"""Domain & cache SQL queries against chat_agent_events."""

AGENT_COMBOS = """
SELECT
    payload_json->>'combo' AS combo,
    COUNT(*) AS count
FROM chat_agent_events
WHERE event_type = 'domain_classification'
  AND created_at > NOW() - INTERVAL '7 days'
  AND payload_json->>'combo' IS NOT NULL
GROUP BY combo
ORDER BY count DESC
LIMIT 20;
"""

RETRIEVAL_QUALITY = """
SELECT
    agent_id AS domain,
    ROUND(AVG((payload_json->>'top_score')::numeric)::numeric, 3) AS avg_top_score,
    ROUND(AVG((payload_json->>'mean_score')::numeric)::numeric, 3) AS avg_mean_score,
    COUNT(*) AS request_count
FROM chat_agent_events
WHERE event_type = 'retrieval'
  AND created_at > NOW() - INTERVAL '7 days'
  AND payload_json->>'top_score' IS NOT NULL
GROUP BY agent_id
ORDER BY request_count DESC;
"""

SOURCE_BLEND = """
SELECT
    COALESCE(payload_json->>'source', 'unknown') AS source,
    COUNT(*) AS count
FROM chat_agent_events
WHERE event_type = 'retrieval'
  AND created_at > NOW() - INTERVAL '7 days'
GROUP BY source
ORDER BY count DESC;
"""

DOMAIN_KPIS = """
SELECT
    COUNT(*) AS total_requests,
    ROUND(AVG((payload_json->>'mean_score')::numeric)::numeric, 3) AS avg_retrieval_score,
    ROUND(AVG((payload_json->>'latency_ms')::numeric)::numeric, 1) AS avg_pipeline_latency
FROM chat_agent_events
WHERE event_type = 'retrieval'
  AND created_at > NOW() - INTERVAL '7 days';
"""

# Cache rates come from Azure Monitor OTel, but we expose placeholder SQL
# that returns empty if the data isn't available in PG.
CACHE_RATES = """
SELECT
    payload_json->>'cache_type' AS cache_type,
    COUNT(*) FILTER (WHERE payload_json->>'cache_hit' = 'true') AS hits,
    COUNT(*) FILTER (WHERE payload_json->>'cache_hit' = 'false') AS misses
FROM chat_agent_events
WHERE event_type = 'retrieval'
  AND created_at > NOW() - INTERVAL '7 days'
  AND payload_json->>'cache_type' IS NOT NULL
GROUP BY cache_type
ORDER BY COUNT(*) DESC;
"""
