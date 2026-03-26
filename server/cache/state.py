"""In-memory cache for computed API responses."""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any


@dataclass
class CacheState:
    last_sync: datetime | None = None
    is_syncing: bool = False
    sync_errors: list[str] = field(default_factory=list)

    # Cached API responses (computed by metrics_service)
    overview: dict[str, Any] = field(default_factory=dict)
    adoption: dict[str, Any] = field(default_factory=dict)
    feedback: dict[str, Any] = field(default_factory=dict)
    pipeline: dict[str, Any] = field(default_factory=dict)
    cost: dict[str, Any] = field(default_factory=dict)
    domains: dict[str, Any] = field(default_factory=dict)

    def mark_synced(self) -> None:
        self.last_sync = datetime.now(timezone.utc)
        self.is_syncing = False

    def add_error(self, msg: str) -> None:
        ts = datetime.now(timezone.utc).isoformat()
        self.sync_errors.append(f"[{ts}] {msg}")
        self.sync_errors = self.sync_errors[-10:]

    def status(self) -> dict:
        return {
            "last_sync": self.last_sync.isoformat() if self.last_sync else None,
            "is_syncing": self.is_syncing,
            "errors": self.sync_errors[-5:],
        }
