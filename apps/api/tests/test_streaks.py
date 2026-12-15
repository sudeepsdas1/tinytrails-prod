from datetime import UTC, date, datetime

from app.streaks import compute_streak, local_today


def d(day: int) -> date:
    return date(2027, 1, day)


def test_no_activity():
    assert compute_streak(set(), d(5)) == (0, 0)


def test_run_ending_today():
    assert compute_streak({d(3), d(4), d(5)}, d(5)) == (3, 3)


def test_alive_through_today_when_yesterday_was_played():
    assert compute_streak({d(3), d(4)}, d(5)) == (2, 2)


def test_missed_day_resets_but_longest_is_kept():
    assert compute_streak({d(1), d(2), d(3), d(6)}, d(6)) == (1, 3)


def test_two_days_ago_is_a_broken_streak():
    assert compute_streak({d(1), d(2)}, d(5)) == (0, 2)


def test_local_today_uses_the_parents_time_zone():
    now = datetime(2027, 1, 1, 22, 30, tzinfo=UTC)  # already Jan 2 in Kolkata (UTC+5:30)
    assert local_today("Asia/Kolkata", now) == date(2027, 1, 2)
    assert local_today("UTC", now) == date(2027, 1, 1)
    assert local_today("Not/AZone", now) == date(2027, 1, 1)
