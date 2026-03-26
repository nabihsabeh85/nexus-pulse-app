"""Aggregation service — runs SQL queries and shapes API responses."""

from __future__ import annotations
from services.pg_client import fetch_all, fetch_one
from queries import adoption, feedback, pipeline, cost, domain


def _row(r: dict | None, defaults: dict | None = None) -> dict:
    """Return row dict with defaults for missing keys."""
    out = defaults.copy() if defaults else {}
    if r:
        out.update({k: v for k, v in r.items() if v is not None})
    return out


def _rows(rs: list[dict]) -> list[dict]:
    """Serialise date/uuid objects to strings."""
    out = []
    for r in rs:
        row = {}
        for k, v in r.items():
            row[k] = v.isoformat() if hasattr(v, "isoformat") else v
            if hasattr(v, "hex"):
                row[k] = str(v)
        out.append(row)
    return out


async def compute_overview() -> dict:
    wau_r, mau_r, total_r, fb_r = await __import__("asyncio").gather(
        fetch_one(adoption.WEEKLY_ACTIVE_USERS),
        fetch_one(adoption.MONTHLY_ACTIVE_USERS),
        fetch_one(adoption.TOTAL_QUERIES),
        fetch_one(feedback.SUMMARY),
    )
    wau = (wau_r or {}).get("wau", 0) or 0
    mau = (mau_r or {}).get("mau", 0) or 0
    total = (total_r or {}).get("total", 0) or 0
    fb = _row(fb_r, {"total": 0, "thumbs_up": 0, "thumbs_down": 0, "positive_rate": 0})
    stickiness = round(100 * wau / mau, 1) if mau else 0
    return {
        "wau": wau,
        "mau": mau,
        "totalQueries": total,
        "stickiness": stickiness,
        "positiveRate": float(fb["positive_rate"]),
        "feedbackTotal": fb["total"],
        "thumbsUp": fb["thumbs_up"],
        "thumbsDown": fb["thumbs_down"],
    }


async def compute_adoption() -> dict:
    import asyncio
    wau_r, mau_r, total_r, qpu_r, trend_r, avg_r = await asyncio.gather(
        fetch_one(adoption.WEEKLY_ACTIVE_USERS),
        fetch_one(adoption.MONTHLY_ACTIVE_USERS),
        fetch_one(adoption.TOTAL_QUERIES),
        fetch_one(adoption.QUERIES_PER_USER),
        fetch_all(adoption.QUERY_TREND),
        fetch_one(adoption.AVG_RESPONSE_TIME),
    )
    wau = (wau_r or {}).get("wau", 0) or 0
    mau = (mau_r or {}).get("mau", 0) or 0
    return {
        "wau": wau,
        "mau": mau,
        "stickiness": round(100 * wau / mau, 1) if mau else 0,
        "totalQueries": (total_r or {}).get("total", 0) or 0,
        "queriesPerUser": float((qpu_r or {}).get("queries_per_user", 0) or 0),
        "queryTrend": _rows(trend_r),
        "avgResponseTimeMs": float((avg_r or {}).get("avg_ms", 0) or 0),
    }


async def compute_feedback() -> dict:
    import asyncio
    summary_r, tags_r, trend_r, items_r = await asyncio.gather(
        fetch_one(feedback.SUMMARY),
        fetch_all(feedback.TAG_BREAKDOWN),
        fetch_all(feedback.TREND),
        fetch_all(feedback.FEEDBACK_ITEMS),
    )
    return {
        "summary": _row(summary_r, {"total": 0, "thumbs_up": 0, "thumbs_down": 0, "positive_rate": 0}),
        "tagBreakdown": _rows(tags_r),
        "trend": _rows(trend_r),
        "feedbackItems": _rows(items_r),
    }


async def compute_pipeline() -> dict:
    import asyncio
    wf_r, ttft_r, hist_r, err_r, rate_r = await asyncio.gather(
        fetch_one(pipeline.WATERFALL_AVG),
        fetch_one(pipeline.TTFT_PERCENTILES),
        fetch_all(pipeline.LATENCY_HISTOGRAM),
        fetch_all(pipeline.ERROR_BREAKDOWN),
        fetch_one(pipeline.ERROR_RATE),
    )
    return {
        "waterfall": _row(wf_r, {}),
        "ttft": _row(ttft_r, {"p50": 0, "p95": 0, "p99": 0}),
        "latencyBins": _rows(hist_r),
        "errors": _rows(err_r),
        "errorRate": float((rate_r or {}).get("error_rate", 0) or 0),
    }


async def compute_cost() -> dict:
    import asyncio
    today_r, ts_r, cpd_r, util_r = await asyncio.gather(
        fetch_one(cost.TOKENS_TODAY),
        fetch_all(cost.TOKEN_TIME_SERIES),
        fetch_all(cost.COST_PER_DAY),
        fetch_all(cost.CONTEXT_UTILIZATION),
    )
    today = _row(today_r, {"tokens_today": 0, "cost_today": 0, "avg_cost_per_turn": 0, "avg_context_util": 0})

    # Build utilization histogram bins
    utils_list = [float(r["utilization"]) for r in util_r if r.get("utilization") is not None]
    util_bins: list[dict] = []
    if utils_list:
        for lo in range(0, 100, 10):
            hi = lo + 10
            count = sum(1 for v in utils_list if lo / 100 <= v < hi / 100)
            util_bins.append({"range": f"{lo}-{hi}%", "count": count})

    return {
        "tokensToday": today["tokens_today"],
        "costToday": float(today["cost_today"]),
        "avgCostPerTurn": float(today["avg_cost_per_turn"]),
        "avgContextUtil": float(today["avg_context_util"]),
        "tokenTimeSeries": _rows(ts_r),
        "costPerDay": _rows(cpd_r),
        "contextUtilBins": util_bins,
    }


async def compute_domains() -> dict:
    import asyncio
    combos_r, quality_r, blend_r, kpis_r, cache_r = await asyncio.gather(
        fetch_all(domain.AGENT_COMBOS),
        fetch_all(domain.RETRIEVAL_QUALITY),
        fetch_all(domain.SOURCE_BLEND),
        fetch_one(domain.DOMAIN_KPIS),
        fetch_all(domain.CACHE_RATES),
    )
    kpis = _row(kpis_r, {"total_requests": 0, "avg_retrieval_score": 0, "avg_pipeline_latency": 0})

    # Build source blend dict
    source_blend = {}
    for r in blend_r:
        source_blend[r["source"]] = r["count"]

    # Build cache rates list
    cache_rates = []
    for r in cache_r:
        hits = r.get("hits", 0) or 0
        misses = r.get("misses", 0) or 0
        total = hits + misses
        cache_rates.append({
            "cacheType": r["cache_type"],
            "hits": hits,
            "misses": misses,
            "hitRate": round(100 * hits / total, 1) if total else 0,
        })

    return {
        "totalRequests": kpis["total_requests"],
        "avgRetrievalScore": float(kpis["avg_retrieval_score"]),
        "avgPipelineLatency": float(kpis["avg_pipeline_latency"]),
        "agentCombos": _rows(combos_r),
        "retrievalQuality": _rows(quality_r),
        "sourceBlend": source_blend,
        "cacheRates": cache_rates,
    }
