"""FSRS v4.5 Spaced Repetition Scheduler for vocabulary, grammar, and weak phonemes/tones."""
from __future__ import annotations

import math
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

# Standard FSRS default weights (compact subset for stability & difficulty updates)
DEFAULT_W = [
    0.40255, 1.18385, 3.173, 15.69105,  # initial stability for Again, Hard, Good, Easy
    7.1949, 0.5345, 1.4604, 0.0046,
    1.54575, 0.1192, 1.01925, 1.9395,
    0.11, 0.29605, 2.2698, 0.2315, 2.9898,
]


@dataclass
class FSRSResult:
    stability: float
    difficulty: float
    interval_days: float
    retrievability: float
    due_at: str


def clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def schedule_fsrs(
    stability: float,
    difficulty: float,
    reps: int,
    rating: int,
    elapsed_days: float = 0.0,
    desired_retention: float = 0.9,
) -> FSRSResult:
    """Compute next FSRS state for rating in {1: Again, 2: Hard, 3: Good, 4: Easy}."""
    rating = int(clamp(rating, 1, 4))
    now = datetime.now(timezone.utc)

    if reps == 0 or stability <= 0.0:
        new_s = DEFAULT_W[rating - 1]
        new_d = clamp(DEFAULT_W[4] - math.exp(DEFAULT_W[5] * (rating - 1)) + 1.0, 1.0, 10.0)
        retrievability = 1.0
    else:
        retrievability = (1.0 + elapsed_days / (9.0 * max(stability, 0.1))) ** -1.0
        # Difficulty mean reversion
        d0_good = DEFAULT_W[4] - math.exp(DEFAULT_W[5] * 2) + 1.0
        delta_d = -DEFAULT_W[6] * (rating - 3)
        new_d = clamp(
            DEFAULT_W[7] * d0_good + (1.0 - DEFAULT_W[7]) * (difficulty + delta_d),
            1.0,
            10.0,
        )
        if rating == 1:
            # Lapse: sharply reduce stability for immediate reinforcement
            new_s = max(
                0.2,
                DEFAULT_W[11]
                * (new_d ** -DEFAULT_W[12])
                * (((stability + 1.0) ** DEFAULT_W[13]) - 1.0)
                * math.exp(DEFAULT_W[14] * (1.0 - retrievability)),
            )
        else:
            hard_penalty = DEFAULT_W[15] if rating == 2 else 1.0
            easy_bonus = DEFAULT_W[16] if rating == 4 else 1.0
            gain = (
                math.exp(DEFAULT_W[8])
                * (11.0 - new_d)
                * (stability ** -DEFAULT_W[9])
                * (math.exp(DEFAULT_W[10] * (1.0 - retrievability)) - 1.0)
                * hard_penalty
                * easy_bonus
            )
            new_s = max(0.25, stability * (1.0 + gain))

    if rating == 1:
        # Review again in ~10 minutes
        interval_days = 10.0 / 1440.0
    else:
        interval_days = max(0.5, new_s * 9.0 * (1.0 / desired_retention - 1.0))

    due_at = (now + timedelta(days=interval_days)).isoformat()
    return FSRSResult(
        stability=round(new_s, 4),
        difficulty=round(new_d, 4),
        interval_days=round(interval_days, 3),
        retrievability=round(retrievability, 4),
        due_at=due_at,
    )
