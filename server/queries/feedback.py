"""Feedback SQL queries against message_feedback."""

SUMMARY = """
SELECT
    COUNT(*) AS total,
    COUNT(*) FILTER (WHERE rating = 1) AS thumbs_up,
    COUNT(*) FILTER (WHERE rating = -1) AS thumbs_down,
    ROUND(
        100.0 * COUNT(*) FILTER (WHERE rating = 1) / NULLIF(COUNT(*), 0), 1
    ) AS positive_rate
FROM message_feedback
WHERE created_at > NOW() - INTERVAL '30 days';
"""

TAG_BREAKDOWN = """
SELECT tag, COUNT(*) AS count
FROM message_feedback, UNNEST(feedback_tags) AS tag
WHERE created_at > NOW() - INTERVAL '30 days'
GROUP BY tag
ORDER BY count DESC;
"""

TREND = """
SELECT
    DATE(created_at) AS date,
    COUNT(*) FILTER (WHERE rating = 1) AS positive,
    COUNT(*) FILTER (WHERE rating = -1) AS negative
FROM message_feedback
WHERE created_at > NOW() - INTERVAL '30 days'
GROUP BY DATE(created_at)
ORDER BY date;
"""

FEEDBACK_ITEMS = """
SELECT
    id,
    turn_id,
    session_id,
    user_id,
    rating,
    feedback_tags,
    feedback_text,
    created_at
FROM message_feedback
WHERE created_at > NOW() - INTERVAL '30 days'
ORDER BY created_at DESC
LIMIT 500;
"""
