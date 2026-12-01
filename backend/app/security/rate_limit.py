from collections import defaultdict
import time
from fastapi import HTTPException, Request, status


class SlidingWindowRateLimiter:
    def __init__(self, max_requests: int = 30, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._buckets: dict[str, list[float]] = defaultdict(list)

    def check(self, key: str) -> None:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        entries = [t for t in self._buckets[key] if t > cutoff]
        if len(entries) >= self.max_requests:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Rate limit exceeded. Please wait briefly before retrying.",
            )
        entries.append(now)
        self._buckets[key] = entries


assistant_rate_limiter = SlidingWindowRateLimiter(max_requests=30, window_seconds=60)
auth_rate_limiter = SlidingWindowRateLimiter(max_requests=15, window_seconds=60)


def enforce_rate_limit(request: Request, limiter: SlidingWindowRateLimiter) -> None:
    ip = request.client.host if request.client else "unknown"
    limiter.check(f"{request.url.path}:{ip}")
