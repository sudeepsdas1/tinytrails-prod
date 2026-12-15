"""Server pushes through Firebase Cloud Messaging. Messages never contain a child's name."""

import json
from dataclasses import dataclass
from typing import Protocol

from app.config import settings

TITLE = "Tiny Trails"
BODY = "Keep your streak going! Today's little adventure is waiting."


class PushSender(Protocol):
    enabled: bool

    def send(self, tokens: list[str], title: str, body: str) -> list[str]:
        """Sends to each token. Returns the tokens FCM says are no longer valid."""
        ...


@dataclass
class DisabledSender:
    enabled: bool = False

    def send(self, tokens: list[str], title: str, body: str) -> list[str]:
        return []


class FirebaseSender:
    enabled = True

    def __init__(self, service_account_json: str):
        import firebase_admin
        from firebase_admin import credentials

        cred = credentials.Certificate(json.loads(service_account_json))
        try:
            self._app = firebase_admin.get_app("tinytrails")
        except ValueError:
            self._app = firebase_admin.initialize_app(cred, name="tinytrails")

    def send(self, tokens: list[str], title: str, body: str) -> list[str]:
        from firebase_admin import messaging

        invalid: list[str] = []
        for start in range(0, len(tokens), 500):
            chunk = tokens[start : start + 500]
            messages = [
                messaging.Message(
                    token=t, notification=messaging.Notification(title=title, body=body)
                )
                for t in chunk
            ]
            result = messaging.send_each(messages, app=self._app)
            for token, response in zip(chunk, result.responses, strict=True):
                if not response.success and isinstance(
                    response.exception,
                    (messaging.UnregisteredError, messaging.SenderIdMismatchError),
                ):
                    invalid.append(token)
        return invalid


def get_sender() -> PushSender:
    if not settings.firebase_service_account_json:
        return DisabledSender()
    return FirebaseSender(settings.firebase_service_account_json)
