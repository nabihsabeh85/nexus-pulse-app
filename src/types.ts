// ── Overview ──
export interface OverviewData {
  wau: number;
  mau: number;
  totalQueries: number;
  stickiness: number;
  positiveRate: number;
  feedbackTotal: number;
  thumbsUp: number;
  thumbsDown: number;
}

// ── Adoption ──
export interface QueryTrendItem {
  date: string;
  count: number;
}

export interface AdoptionData {
  wau: number;
  mau: number;
  stickiness: number;
  totalQueries: number;
  queriesPerUser: number;
  queryTrend: QueryTrendItem[];
  avgResponseTimeMs: number;
}

// ── Feedback ──
export interface FeedbackSummary {
  total: number;
  thumbs_up: number;
  thumbs_down: number;
  positive_rate: number;
}

export interface TagBreakdownItem {
  tag: string;
  count: number;
}

export interface FeedbackTrendItem {
  date: string;
  positive: number;
  negative: number;
}

export interface FeedbackItem {
  id: string;
  turn_id: string;
  session_id: string;
  user_id: string;
  rating: number;
  feedback_tags: string[];
  feedback_text: string | null;
  created_at: string;
}

export interface FeedbackData {
  summary: FeedbackSummary;
  tagBreakdown: TagBreakdownItem[];
  trend: FeedbackTrendItem[];
  feedbackItems: FeedbackItem[];
}

// ── Pipeline ──
export interface WaterfallPhases {
  cf_prestream: number;
  memory_preload: number;
  mode_classification: number;
  domain_classification: number;
  domain_retrieval: number;
  graph_enrichment: number;
  prompt_composition: number;
  llm_ttft: number;
}

export interface TTFTPercentiles {
  p50: number;
  p95: number;
  p99: number;
}

export interface LatencyBin {
  bucket: number;
  count: number;
}

export interface ErrorBreakdown {
  error_type: string;
  count: number;
}

export interface PipelineData {
  waterfall: WaterfallPhases;
  ttft: TTFTPercentiles;
  latencyBins: LatencyBin[];
  errors: ErrorBreakdown[];
  errorRate: number;
}

// ── Cost ──
export interface TokenTimeSeriesItem {
  date: string;
  prompt_tokens: number;
  completion_tokens: number;
}

export interface CostPerDayItem {
  date: string;
  turns: number;
  total_cost: number;
  avg_cost_per_turn: number;
  total_tokens: number;
}

export interface ContextUtilBin {
  range: string;
  count: number;
}

export interface CostData {
  tokensToday: number;
  costToday: number;
  avgCostPerTurn: number;
  avgContextUtil: number;
  tokenTimeSeries: TokenTimeSeriesItem[];
  costPerDay: CostPerDayItem[];
  contextUtilBins: ContextUtilBin[];
}

// ── Domain ──
export interface AgentCombo {
  combo: string;
  count: number;
}

export interface RetrievalQualityItem {
  domain: string;
  avg_top_score: number;
  avg_mean_score: number;
  request_count: number;
}

export interface CacheRateItem {
  cacheType: string;
  hits: number;
  misses: number;
  hitRate: number;
}

export interface DomainData {
  totalRequests: number;
  avgRetrievalScore: number;
  avgPipelineLatency: number;
  agentCombos: AgentCombo[];
  retrievalQuality: RetrievalQualityItem[];
  sourceBlend: Record<string, number>;
  cacheRates: CacheRateItem[];
}

// ── Combined ──
export interface DashboardData {
  overview: OverviewData | null;
  adoption: AdoptionData | null;
  feedback: FeedbackData | null;
  pipeline: PipelineData | null;
  cost: CostData | null;
  domains: DomainData | null;
  status: Record<string, unknown> | null;
}
