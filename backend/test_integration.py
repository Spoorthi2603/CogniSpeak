import sys
import os
import time
import requests
import asyncio
import websockets
import json

BASE_URL = "http://localhost:8000"
WS_URL = "ws://localhost:8000/ws/live-analysis"

async def test_integration():
    print("1. Testing Health Check...")
    r = requests.get(f"{BASE_URL}/health")
    assert r.status_code == 200, "Health check failed"
    print("Health check OK:", r.json())

    print("\n2. Testing Start Session...")
    payload = {"user_name": "TestUser"}
    r = requests.post(f"{BASE_URL}/api/session/start", json=payload)
    assert r.status_code == 200, "Start session failed"
    session_data = r.json()
    session_id = session_data["id"]
    print(f"Session started successfully. ID: {session_id}")

    print("\n3. Testing WebSocket Live Analysis Connection...")
    # Send dummy base64 JPEG and audio chunk
    dummy_payload = {
        "session_id": session_id,
        "frame_b64": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=",
        "audio_b64": "data:audio/webm;base64,GkXfo6NChoEBQveBAULygQRC84EIQoKEd2VibWR1cHguY29kZWNzLmdvb2dsZS5vY2Vhbg==",
        "audio_duration": 1.0,
        "browser_transcript": "Hello user, today I want to tell you about public speaking."
    }
    
    async with websockets.connect(WS_URL) as ws:
        print("Connected to WebSocket.")
        await ws.send(json.dumps(dummy_payload))
        response = await ws.recv()
        resp_data = json.loads(response)
        print("WebSocket Response received:")
        print(json.dumps(resp_data, indent=2))
        assert "anxiety_score" in resp_data, "Response missing anxiety_score"
        assert "anxiety_level" in resp_data, "Response missing anxiety_level"
        print("WebSocket analysis check OK.")

    print("\n4. Testing Get Session Analysis...")
    r = requests.get(f"{BASE_URL}/api/analysis/session/{session_id}")
    assert r.status_code == 200, "Get session analysis failed"
    analysis_results = r.json()
    print(f"Retrieved {len(analysis_results)} analysis records.")
    assert len(analysis_results) >= 1, "Expected at least 1 analysis record saved"

    print("\n5. Testing End Session...")
    r = requests.post(f"{BASE_URL}/api/session/end/{session_id}")
    assert r.status_code == 200, "End session failed"
    end_data = r.json()
    print("Session ended. Report generated:")
    print(json.dumps(end_data.get("report"), indent=2))
    assert "report" in end_data, "Response missing report"

    print("\n6. Testing Get History...")
    r = requests.get(f"{BASE_URL}/api/history/TestUser")
    assert r.status_code == 200, "Get history failed"
    history = r.json()
    print(f"User TestUser has {len(history)} sessions in history.")
    assert any(s["id"] == session_id for s in history), "Session ID not found in history"

    print("\n7. Testing Delete Session...")
    r = requests.delete(f"{BASE_URL}/api/history/session/{session_id}")
    assert r.status_code == 200, "Delete session failed"
    print("Session deleted OK.")

    print("\n8. Testing Task & Gamification Auto-sync Integration...")
    task_user = f"TaskUser_{int(time.time())}"
    
    # Check initial state
    r = requests.get(f"{BASE_URL}/api/tasks/streak/{task_user}")
    assert r.status_code == 200
    data = r.json()
    assert data["total_xp"] == 0, f"Expected 0 XP, got {data['total_xp']}"
    assert len(data["completed_today"]) == 0
    
    # 1. Complete standard task
    payload = {"user_name": task_user, "task_id": "breathing", "xp_earned": 50}
    r = requests.post(f"{BASE_URL}/api/tasks/complete", json=payload)
    assert r.status_code == 200
    assert r.json()["total_xp"] == 50
    
    # 2. Try completing same standard task again - should fail
    r = requests.post(f"{BASE_URL}/api/tasks/complete", json=payload)
    assert r.status_code == 400, "Expected failure on duplicate standard task completion"
    print("Standard task duplication check OK.")
    
    # 3. Complete game task (multiple plays allowed)
    payload_game = {"user_name": task_user, "task_id": "game_tongue-twister", "xp_earned": 60}
    r = requests.post(f"{BASE_URL}/api/tasks/complete", json=payload_game)
    assert r.status_code == 200
    
    # 4. Play game again - should succeed
    payload_game_2 = {"user_name": task_user, "task_id": "game_tongue-twister", "xp_earned": 80}
    r = requests.post(f"{BASE_URL}/api/tasks/complete", json=payload_game_2)
    assert r.status_code == 200
    print("Game multiple play validation OK.")
    
    # 5. Check daily tasks list - tongue_twister daily task should be auto-completed
    r = requests.get(f"{BASE_URL}/api/tasks/daily/{task_user}")
    assert r.status_code == 200
    daily_data = r.json()
    tasks_list = daily_data["tasks"]
    tongue_twister_task = next((t for t in tasks_list if t["task_id"] == "tongue_twister"), None)
    assert tongue_twister_task is not None
    assert tongue_twister_task["completed"] is True, "Matching daily task was not auto-completed"
    
    # XP breakdown:
    # - Breathing: 50
    # - Game play 1: 60
    # - Game play 2: 80
    # - Auto-completed daily task (tongue_twister): 40
    # Total = 230 XP
    expected_xp = 50 + 60 + 80 + 40
    assert daily_data["total_xp"] == expected_xp, f"Expected {expected_xp} total XP, got {daily_data['total_xp']}"
    print("Game to daily task mapping & XP consolidation OK.")
    
    # 6. Auto-complete record_speech on ended session
    r = requests.post(f"{BASE_URL}/api/session/start", json={"user_name": task_user})
    assert r.status_code == 200
    sess_id = r.json()["id"]
    
    # Send live analysis packet so there's analysis data
    dummy_payload = {
        "session_id": sess_id,
        "frame_b64": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=",
        "audio_b64": "data:audio/webm;base64,GkXfo6NChoEBQveBAULygQRC84EIQoKEd2VibWR1cHguY29kZWNzLmdvb2dsZS5vY2Vhbg==",
        "audio_duration": 1.0,
        "browser_transcript": "Hello user, today I want to tell you about public speaking."
    }
    async with websockets.connect(WS_URL) as ws:
        await ws.send(json.dumps(dummy_payload))
        await ws.recv()
        
    print("Waiting 11s to satisfy session duration for task auto-completion...")
    time.sleep(11)
    
    r = requests.post(f"{BASE_URL}/api/session/end/{sess_id}")
    assert r.status_code == 200
    
    # Check if record_speech is marked as completed
    r = requests.get(f"{BASE_URL}/api/tasks/daily/{task_user}")
    assert r.status_code == 200
    record_task = next((t for t in r.json()["tasks"] if t["task_id"] == "record_speech"), None)
    assert record_task is not None
    assert record_task["completed"] is True, "record_speech daily task was not auto-completed upon ending session"
    print("Session ending auto-completes record_speech task OK.")

    print("\nAll integration tests passed successfully!")

if __name__ == "__main__":
    asyncio.run(test_integration())
