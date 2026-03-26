"""Pipeline performance SQL queries against chat_agent_events timing events."""

WATERFALL_AVG = """
SELECT
    ROUND(AVG((payload_json->'phases'->>'cf_prestream')::numeric), 1) AS cf_prestream,
    ROUND(AVG((payload_json->'phases'->>'memory_preload')::numeric), 1) AS memory_preload,
    ROUND(AVG((payload_json->'phases'->>'mode_classification')::numeric), 1) AS mode_classification,
    ROUND(AVG((payload_json->'phases'->>'domain_classification')::numeric), 1) AS domain_classification,
    ROUND(AVG((payload_json->'phases'->>'domain_retrieval')::numeric), 1) AS domain_retrieval,
    ROUND(AVG((payload_json->'phases'->>'graph_enrichment')::numeric), 1) AS graph_enrichment,
    ROUND(AVG((payload_json->'phases'->>'prompt_composition')::numeric), 1) AS prompt_composition,
    ROUND(AVG((payload_json->'phases'->>'llm_ttft')::numeric), 1) AS llm_ttft
FROM chat_agent_events
WHERE event_type = 'timing'
  AND created_at > NOW() - INTERVAL '7 days'
  AND payload_json->'phases' IS NOT NULL;
"""

TTFT_PERCENTILES = """
SELECT
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY (payload_json->>'ttft_ms')::numeric)::numeric, 1) AS p50,
    ROUND(PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY (payload_json->>'ttft_ms')::numeric)::numeric, 1) AS p95,
    ROUND(PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY (payload_json->>'ttft_ms')::numeric)::numeric, 1) AS p99
FROM chat_agent_events
WHERE event_type = 'timing'
  AND created_at > NOW() - INTERVAL '7 days'
  AND payload_json->>'ttft_ms' IS NOT NULL;
"""

LATENCY_HISTOGRAM = """
SELECT
    width_bucket(
        (payload_json->>'total_ms')::numeric,
        0, 20000, 20
    ) AS bucket,
    COUNT(*) AS count
FROM chat_agent_events
WHERE event_type = 'timing'
  AND created_at > NOW() - INTERVAL '7 days'
  AND payload_json->>'total_ms' IS NOT NULL
GROUP BY bucket
ORDER BY bucket;
"""

ERROR_BREAKDOWN = """
SELECT
    COALESCE(payload_json->>'error_code', message, 'unknown') AS error_type,
    COUNT(*) AS count
FROM chat_agent_events
WHERE event_type = 'error'
  AND created_at > NOW() - INTERVAL '7 days'
GROUP BY error_type
ORDER BY count DESC;
"""

ERROR_RATE = """
SELECT
    ROUND(
        100.0 * COUNT(*) FILTER (WHERE event_type = 'error')
        / NULLIF(COUNT(*) FILTER (WHERE event_type = 'timing'), 0),
        2
    ) AS error_rate
FROM chat_agent_events
WHERE created_at > NOW() - INTERVAL '7 days'
  AND event_type IN ('timing', 'error');
"""
