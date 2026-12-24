from datetime import UTC, date, datetime, timedelta
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator

Level = Literal[1, 2]
Buddy = Literal["lion", "bunny", "panda", "fox", "owl", "elephant", "koala", "tiger"]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


class ProfileOut(BaseModel):
    id: UUID
    first_name: str
    level: Level
    buddy: Buddy
    start_date: date


class DayIn(Strict):
    level: Level
    day: int = Field(ge=1, le=365)
    completed_at: datetime
    stars: int = Field(default=3, ge=1, le=3)

    @field_validator("completed_at")
    @classmethod
    def not_in_future(cls, v: datetime) -> datetime:
        if v.tzinfo is None:
            raise ValueError("completed_at needs a time zone")
        if v > datetime.now(UTC) + timedelta(days=1):
            raise ValueError("completed_at is in the future")
        return v


class TopicIn(Strict):
    topic_id: str = Field(pattern=r"^a[23]-d[0-9]{3}-t[1-5]$")
    revision_done: bool = False
    activity_done: bool = False
    parent_card_status: Literal["done", "later"] | None = None
    missed_items: list[Annotated[str, StringConstraints(min_length=1, max_length=60)]] = Field(
        default_factory=list, max_length=20
    )
    client_updated_at: datetime


class ProgressIn(Strict):
    days: list[DayIn] = Field(default_factory=list, max_length=400)
    topics: list[TopicIn] = Field(default_factory=list, max_length=2000)


class StreakOut(BaseModel):
    current: int
    longest: int
    last_active_date: date | None
    today: date


class ProgressOut(BaseModel):
    days_done: int
    stars: int
    streak: StreakOut


class ProgressSummary(BaseModel):
    days: list[dict]
    streak: StreakOut


class ExplorerOut(BaseModel):
    nickname: str
    buddy: str
    days_done: int
    streak: int
    gifts: int = 0
    trophies: int = 0
    sample: bool = False


class ExplorerMine(BaseModel):
    nickname: str | None = None


class ExplorerOptIn(Strict):
    nickname: str = Field(pattern=r"^[A-Za-z0-9 _-]{2,20}$")


class PushTokenIn(Strict):
    token: str = Field(min_length=20, max_length=4096)
    platform: Literal["android", "ios"]


class ContentVersionOut(BaseModel):
    version: str
    levels: dict[str, dict[str, int]]
