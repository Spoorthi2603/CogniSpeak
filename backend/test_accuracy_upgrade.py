"""Unit tests for upgraded CogniSpeak AI accuracy components."""
import sys

def test_anxiety_scorer_real_facial():
    from services.anxiety_scorer import AnxietyScorer
    scorer = AnxietyScorer()
    speech = {"speech_rate": 160, "filler_word_count": 3, "pause_count": 6}
    facial = {"eye_contact_score": 35.0, "facial_tension_score": 65.0,
              "head_stability_score": 40.0, "is_simulated": False}
    result = scorer.calculate_anxiety_score(speech, facial)
    print(f"  [1] Real facial -> level={result['anxiety_level']}, score={result['anxiety_score']}, simulated={result['is_simulated']}")
    assert result["anxiety_level"] in ("Moderate", "High"), f"Expected Moderate/High, got {result['anxiety_level']}"
    assert result["is_simulated"] == False
    assert "head_stability_anxiety" in result["component_scores"], "head_stability missing from component_scores"
    print("  PASS")

def test_anxiety_scorer_simulated_facial():
    from services.anxiety_scorer import AnxietyScorer
    scorer = AnxietyScorer()
    speech = {"speech_rate": 160, "filler_word_count": 3, "pause_count": 6}
    facial_sim = {"eye_contact_score": 70.0, "facial_tension_score": 20.0,
                  "head_stability_score": 80.0, "is_simulated": True}
    result = scorer.calculate_anxiety_score(speech, facial_sim)
    print(f"  [2] Simulated facial -> level={result['anxiety_level']}, score={result['anxiety_score']}, simulated={result['is_simulated']}")
    assert result["is_simulated"] == True
    # Facial component scores must be 0 when simulated
    cs = result["component_scores"]
    assert cs["eye_contact_anxiety"] == 0.0, "eye_contact_anxiety should be 0 when simulated"
    assert cs["facial_tension_anxiety"] == 0.0, "facial_tension_anxiety should be 0 when simulated"
    assert cs["head_stability_anxiety"] == 0.0, "head_stability_anxiety should be 0 when simulated"
    print("  PASS")

def test_anxiety_scorer_insufficient_data():
    from services.anxiety_scorer import AnxietyScorer
    scorer = AnxietyScorer()
    empty_speech = {"speech_rate": 0, "filler_word_count": 0, "pause_count": 0}
    empty_facial = {"eye_contact_score": 0.0, "facial_tension_score": 0.0,
                    "head_stability_score": 0.0, "is_simulated": False}
    result = scorer.calculate_anxiety_score(empty_speech, empty_facial)
    print(f"  [3] Insufficient data -> level={result['anxiety_level']}")
    assert result["anxiety_level"] == "Insufficient Data", f"Expected Insufficient Data, got {result['anxiety_level']}"
    print("  PASS")

def test_ema_smoothing():
    from services.anxiety_scorer import AnxietyScorer
    scorer = AnxietyScorer()
    good = {"speech_rate": 120, "filler_word_count": 0, "pause_count": 1}
    good_face = {"eye_contact_score": 85.0, "facial_tension_score": 10.0,
                 "head_stability_score": 90.0, "is_simulated": False}
    r1 = scorer.calculate_anxiety_score(good, good_face)
    r2 = scorer.calculate_anxiety_score(good, good_face)
    r3 = scorer.calculate_anxiety_score(good, good_face)
    print(f"  [4] EMA smoothing -> frame1={r1['anxiety_score']}, frame2={r2['anxiety_score']}, frame3={r3['anxiety_score']}")
    # Scores should converge (r3 closer to r2 than r1 was to r2)
    diff_12 = abs(r1["anxiety_score"] - r2["anxiety_score"])
    diff_23 = abs(r2["anxiety_score"] - r3["anxiety_score"])
    assert diff_23 <= diff_12 + 0.1, "EMA should converge across frames"
    print("  PASS")

def test_filler_detection():
    from services.speech_analyzer import SpeechAnalyzer
    analyzer = SpeechAnalyzer()
    text = "you know I was like kind of nervous um and uh basically"
    fillers = analyzer.detect_filler_words(text)
    print(f"  [5] Filler detection -> {fillers}")
    for expected in ["you know", "like", "kind of", "um", "uh", "basically"]:
        assert expected in fillers, f"Expected filler '{expected}' not found in {fillers}"
    print("  PASS")

def test_adaptive_pause_threshold():
    from services.speech_analyzer import SpeechAnalyzer
    import numpy as np
    analyzer = SpeechAnalyzer()
    # Simulate 2 seconds of audio: 1s speech (high RMS) + 0.5s silence + 0.5s speech
    sr = 16000
    speech_seg = (np.sin(2 * np.pi * 440 * np.linspace(0, 1, sr)) * 20000).astype(np.int16)
    silence_seg = np.zeros(int(sr * 0.5), dtype=np.int16)
    audio = np.concatenate([speech_seg, silence_seg, speech_seg])
    result = analyzer._analyze_pauses(audio.astype(np.float32), sr)
    print(f"  [6] Adaptive pauses -> count={result['count']}, total_dur={result['total_duration']}s")
    assert result["count"] >= 1, "Should detect at least 1 pause in audio with silence"
    print("  PASS")

def test_speech_rate():
    from services.speech_analyzer import SpeechAnalyzer
    analyzer = SpeechAnalyzer()
    transcript = " ".join(["word"] * 25)   # 25 words in 10 seconds = 150 wpm
    rate = analyzer.calculate_speech_rate(transcript, 10.0)
    print(f"  [7] Speech rate -> {rate} wpm (expected 150.0)")
    assert rate == 150.0, f"Expected 150.0 wpm, got {rate}"
    print("  PASS")

if __name__ == "__main__":
    tests = [
        test_anxiety_scorer_real_facial,
        test_anxiety_scorer_simulated_facial,
        test_anxiety_scorer_insufficient_data,
        test_ema_smoothing,
        test_filler_detection,
        test_adaptive_pause_threshold,
        test_speech_rate,
    ]
    failed = 0
    print("\n=== CogniSpeak AI — Accuracy Upgrade Unit Tests ===\n")
    for t in tests:
        try:
            t()
        except AssertionError as e:
            print(f"  FAIL: {e}")
            failed += 1
        except Exception as e:
            print(f"  ERROR: {e}")
            failed += 1
    print(f"\n{'='*50}")
    if failed == 0:
        print(f"ALL {len(tests)} TESTS PASSED")
    else:
        print(f"{failed}/{len(tests)} TESTS FAILED")
        sys.exit(1)
