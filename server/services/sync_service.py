"""Background sync — refreshes cached metrics on a timer."""

from __future__ import annotations

import asyncio
from cache.state import CacheState
from services import metrics_service
from config import settings


class SyncService:
    def __init__(self, cache: CacheState) -> None:
        self.cache = cache
        self._task: asyncio.Task | None = None

    async def run_sync(self) -> None:
        self.cache.is_syncing = True
        try:
            # Run sequentially to minimize concurrent DB connections
            compute_fns = [
                ("overview", metrics_service.compute_overview),
                ("adoption", metrics_service.compute_adoption),
                ("feedback", metrics_service.compute_feedback),
                ("pipeline", metrics_service.compute_pipeline),
                ("cost", metrics_service.compute_cost),
                ("domains", metrics_service.compute_domains),
            ]
            for name, fn in compute_fns:
                try:
                    result = await fn()
                    setattr(self.cache, name, result)
                except Exception as e:
                    self.cache.add_error(f"{name}: {e}")
                    print(f"[SYNC] Error computing {name}: {e}")

            self.cache.mark_synced()
            print("[SYNC] Complete")
        except Exception as e:
            self.cache.add_error(str(e))
            self.cache.is_syncing = False
            print(f"[SYNC] Failed: {e}")

    async def _loop(self) -> None:
        while True:
            await self.run_sync()
            await asyncio.sleep(settings.sync_interval_minutes * 60)

    def start(self) -> None:
        if self._task is None or self._task.done():
            self._task = asyncio.create_task(self._loop())
            print(f"[SYNC] Scheduler started (every {settings.sync_interval_minutes}m)")

    def stop(self) -> None:
        if self._task and not self._task.done():
            self._task.cancel()
            print("[SYNC] Scheduler stopped")
