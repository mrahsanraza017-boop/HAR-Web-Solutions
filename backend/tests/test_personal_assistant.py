"""Tests for Physical Personal Assistant tasks, memory capture, and briefing endpoints."""

from fastapi.testclient import TestClient

from app.main import app
from app.services.personal_ai_brain import (
    extract_deterministic_actions,
    personal_ai_brain,
)


def test_parse_actions_from_reply_strips_markers():
    raw = (
        "Noted, Sir. I have saved Ali's number and scheduled your reminder.\n\n"
        '[[PA_ACTION:{"action":"save_memory","key":"ali_phone","value":"+923001234567","category":"contact"}]]\n'
        '[[PA_ACTION:{"action":"create_task","title":"Call Ali","category":"reminder","priority":"high","due_at":"Tomorrow 4pm"}]]'
    )
    clean, actions = personal_ai_brain.parse_actions_from_reply(raw)
    assert "[[PA_ACTION" not in clean
    assert "Noted, Sir." in clean
    assert len(actions) == 2
    assert actions[0]["action"] == "save_memory"
    assert actions[1]["action"] == "create_task"


def test_deterministic_assistant_extraction():
    m1 = extract_deterministic_actions("Remember that office WiFi code is HAR-2026")
    assert len(m1) == 1
    assert m1[0]["action"] == "save_memory"

    m2 = extract_deterministic_actions("Remind me tomorrow at 5pm to review the landing page")
    assert len(m2) == 1
    assert m2[0]["action"] == "create_task"
    assert m2[0]["category"] == "reminder"

    m3 = extract_deterministic_actions("Add a high priority task: Send final invoice to client")
    assert len(m3) == 1
    assert m3[0]["action"] == "create_task"
    assert m3[0]["priority"] == "high"


def test_personal_assistant_tasks_and_briefing_crud():
    with TestClient(app) as client:
        create_res = client.post(
            "/api/personal-ai/tasks",
            json={
                "title": "Pytest verify assistant task lifecycle",
                "category": "task",
                "priority": "high",
                "due_at": "Tomorrow 10:00 AM",
            },
        )
        assert create_res.status_code == 200
        created = create_res.json()["task"]
        task_id = created["id"]
        assert created["status"] == "pending"

        try:
            list_res = client.get("/api/personal-ai/tasks?status=all")
            assert list_res.status_code == 200
            assert any(t["id"] == task_id for t in list_res.json()["tasks"])

            upd_res = client.patch(f"/api/personal-ai/tasks/{task_id}", json={"status": "completed"})
            assert upd_res.status_code == 200
            assert upd_res.json()["task"]["status"] == "completed"

            brief_res = client.get("/api/personal-ai/assistant/briefing")
            assert brief_res.status_code == 200
            assert "pending_tasks" in brief_res.json()
            assert "memories_count" in brief_res.json()
        finally:
            del_res = client.delete(f"/api/personal-ai/tasks/{task_id}")
            assert del_res.status_code == 200
