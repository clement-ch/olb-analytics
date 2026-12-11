import json
import subprocess
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from olb_engine.app import create_app
from olb_engine.mp4probe import probe_mp4
from olb_engine.positions import TELEPORT_SLOTS, players_at

ROOT = Path(__file__).resolve().parents[2]
TOKEN = "test-token"


@pytest.fixture()
def client(tmp_path):
    return TestClient(create_app(token=TOKEN, reports_dir=tmp_path / "reports"))


def auth():
    return {"X-OLB-Token": TOKEN}


def test_positions_are_deterministic_and_in_frame():
    for f in (0, 1, 123, 99_999):
        a, b = players_at(f, 25), players_at(f, 25)
        assert a == b
        assert len(a) == 10
        assert {p.id for p in a} == set(range(1, 11))
        assert all(0 <= p.x <= 1 and 0 <= p.y <= 1 for p in a)


def test_teleporter_changes_slot_every_frame():
    xs = [players_at(f, 25)[9].x for f in range(TELEPORT_SLOTS)]
    assert len(set(xs)) == TELEPORT_SLOTS


def test_health_without_token(client):
    r = client.get("/health")
    assert r.status_code == 200 and r.json()["status"] == "ok"


def test_positions_requires_token(client):
    assert client.get("/positions").status_code == 401
    assert client.get("/positions", headers={"X-OLB-Token": "wrong"}).status_code == 401


def test_positions_endpoint(client):
    r = client.get("/positions", params={"start": 10, "count": 5, "fps": 25}, headers=auth())
    body = r.json()
    assert r.status_code == 200
    assert [f["frame"] for f in body["frames"]] == [10, 11, 12, 13, 14]
    assert all(len(f["players"]) == 10 for f in body["frames"])
    assert body["frames"][0]["players"][0] == players_at(10, 25)[0].to_dict()


def test_cors_for_tauri_origins(client):
    for origin in ("tauri://localhost", "http://tauri.localhost", "app://olb", "http://localhost:1420"):
        r = client.get("/health", headers={"Origin": origin})
        assert r.headers.get("access-control-allow-origin") == origin
    r = client.get("/health", headers={"Origin": "https://evil.example"})
    assert "access-control-allow-origin" not in r.headers


@pytest.fixture(scope="session")
def sample_mp4(tmp_path_factory):
    out = tmp_path_factory.mktemp("v") / "t.mp4"
    subprocess.run(
        [sys.executable, str(ROOT / "tools" / "generate_test_video.py"), "--fps", "30000/1001",
         "--seconds", "2", "--size", "320x180", "--out", str(out)],
        check=True,
    )
    return out


def test_probe_mp4(sample_mp4):
    info = probe_mp4(sample_mp4)
    assert info.codec == "avc1"
    assert (info.width, info.height) == (320, 180)
    assert info.frame_count == 60
    assert info.constant_frame_rate
    assert abs(info.fps - 30000 / 1001) < 1e-3


def test_media_register_probe_and_range_stream(client, sample_mp4):
    r = client.post("/media/register", json={"path": str(sample_mp4)}, headers=auth())
    assert r.status_code == 200
    mid = r.json()["id"]
    probe = client.get(f"/media/{mid}/probe", headers=auth()).json()
    assert probe["video"]["frame_count"] == 60
    assert probe["generator"]["fps_num"] == 30000
    r = client.get(f"/media/{mid}/stream", params={"token": TOKEN}, headers={"Range": "bytes=0-99"})
    assert r.status_code == 206
    assert len(r.content) == 100
    assert r.headers["content-range"].startswith("bytes 0-99/")


def test_report_written(client, tmp_path):
    r = client.post("/reports", json={"platform": {"os": "test"}, "stats": {"checked": 1}}, headers=auth())
    path = Path(r.json()["path"])
    assert path.is_file()
    assert json.loads(path.read_text())["stats"]["checked"] == 1
