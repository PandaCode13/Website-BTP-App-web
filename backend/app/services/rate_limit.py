from collections import defaultdict, deque
from threading import Lock
from time import monotonic

from fastapi import HTTPException, status

WINDOW_SECONDS = 60 * 60
MAX_REQUESTS_PER_WINDOW = 3
_requests: dict[str, deque[float]] = defaultdict(deque)
_lock = Lock()


def enforce_password_reset_limit(client_ip: str, email: str) -> None:
    now = monotonic()
    keys = (f"ip:{client_ip}", f"email:{email.casefold()}")
    with _lock:
        for key in keys:
            timestamps = _requests[key]
            while timestamps and now - timestamps[0] >= WINDOW_SECONDS:
                timestamps.popleft()
        if any(len(_requests[key]) >= MAX_REQUESTS_PER_WINDOW for key in keys):
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Trop de demandes. Réessayez plus tard.",
            )
        for key in keys:
            _requests[key].append(now)
