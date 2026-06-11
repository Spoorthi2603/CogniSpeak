import logging
from typing import List

logger = logging.getLogger(__name__)

SPEECH_RATE_IDEAL_LOW = 100
SPEECH_RATE_IDEAL_HIGH = 150
ANXIETY_LOW_MAX = 33
ANXIETY_MODERATE_MAX = 66

# Base weights (when full real data is available)
BASE_WEIGHTS = {
    "speech_rate":    0.25,
    "filler_words":   0.20,
    "pauses":         0.15,
    "eye_contact":    0.15,   # reduced from 0.20 to make room for head_stability
    "facial_tension": 0.15,   # reduced from 0.20
    "head_stability": 0.10,   # NEW — was computed but never used
}

# EMA smoothing factor (0.3 = 30% new, 70% history → smooth but responsive)
EMA_ALPHA = 0.3


class AnxietyScorer:
    """Computes a weighted anxiety score from speech and facial metrics.

    Accuracy improvements over v1:
    - EMA smoothing across frames: eliminates single-frame spikes
    - Head stability now wired into the score (was computed but ignored)
    - Data quality gating: simulated facial data is downweighted to 0
      and its weight redistributed to speech components
    - Insufficient-data detection: returns a clear flag instead of a
      misleading 'Low' anxiety when all inputs are zero
    - Per-filler-type score cap to prevent outlier inflation
    """

    def __init__(self):
        self._ema_score: float = None   # initialised on first call

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def calculate_anxiety_score(self, speech_metrics: dict, facial_metrics: dict) -> dict:
        try:
            is_simulated = facial_metrics.get("is_simulated", False)

            # Detect insufficient data (empty audio + no face)
            all_speech_zero = (
                speech_metrics.get("speech_rate", 0) == 0
                and speech_metrics.get("filler_word_count", 0) == 0
                and speech_metrics.get("pause_count", 0) == 0
            )
            no_face = facial_metrics.get("eye_contact_score", 0) == 0 and not is_simulated

            if all_speech_zero and no_face:
                return self._insufficient_data_result()

            # Component raw scores (0–100, higher = more anxious)
            speech_rate_anxiety  = self._score_speech_rate(speech_metrics.get("speech_rate", 120))
            filler_anxiety       = self._score_filler_words(
                                       speech_metrics.get("filler_word_count", 0),
                                       speech_metrics.get("speech_rate", 120),
                                   )
            pause_anxiety        = self._score_pauses(speech_metrics.get("pause_count", 0))
            eye_contact_anxiety  = self._score_eye_contact(facial_metrics.get("eye_contact_score", 70))
            facial_tension_anxiety = self._score_facial_tension(facial_metrics.get("facial_tension_score", 30))
            head_stability_anxiety = self._score_head_stability(facial_metrics.get("head_stability_score", 70))

            # Resolve effective weights based on data quality
            weights = self._effective_weights(is_simulated)

            raw_score = (
                speech_rate_anxiety    * weights["speech_rate"]
                + filler_anxiety       * weights["filler_words"]
                + pause_anxiety        * weights["pauses"]
                + eye_contact_anxiety  * weights["eye_contact"]
                + facial_tension_anxiety * weights["facial_tension"]
                + head_stability_anxiety * weights["head_stability"]
            )
            raw_score = max(0.0, min(100.0, raw_score))

            # EMA smoothing
            if self._ema_score is None:
                self._ema_score = raw_score
            else:
                self._ema_score = EMA_ALPHA * raw_score + (1 - EMA_ALPHA) * self._ema_score

            anxiety_score    = round(self._ema_score, 1)
            anxiety_level    = self._anxiety_level_label(anxiety_score)
            confidence_score = round(max(0.0, min(100.0, 100.0 - anxiety_score)), 1)

            suggestions = self._generate_suggestions(
                speech_rate    = speech_metrics.get("speech_rate", 120),
                filler_count   = speech_metrics.get("filler_word_count", 0),
                pause_count    = speech_metrics.get("pause_count", 0),
                eye_contact    = facial_metrics.get("eye_contact_score", 70),
                facial_tension = facial_metrics.get("facial_tension_score", 30),
                head_stability = facial_metrics.get("head_stability_score", 70),
                anxiety_level  = anxiety_level,
                is_simulated   = is_simulated,
            )

            # When facial data is simulated, zero out facial scores in the
            # returned breakdown so it accurately reflects what was used in scoring
            facial_zero = is_simulated
            return {
                "anxiety_score":    anxiety_score,
                "anxiety_level":    anxiety_level,
                "confidence_score": confidence_score,
                "suggestions":      suggestions,
                "is_simulated":     is_simulated,
                "component_scores": {
                    "speech_rate_anxiety":     round(speech_rate_anxiety, 1),
                    "filler_anxiety":          round(filler_anxiety, 1),
                    "pause_anxiety":           round(pause_anxiety, 1),
                    "eye_contact_anxiety":     0.0 if facial_zero else round(eye_contact_anxiety, 1),
                    "facial_tension_anxiety":  0.0 if facial_zero else round(facial_tension_anxiety, 1),
                    "head_stability_anxiety":  0.0 if facial_zero else round(head_stability_anxiety, 1),
                },
            }

        except Exception as e:
            logger.error(f"Error calculating anxiety score: {e}")
            return {
                "anxiety_score":    30.0,
                "anxiety_level":    "Low",
                "confidence_score": 70.0,
                "suggestions":      ["Keep practising — you are doing great!"],
                "is_simulated":     False,
                "component_scores": {},
            }

    def reset_ema(self):
        """Call this at the start of a new session to clear smoothing history."""
        self._ema_score = None

    # ------------------------------------------------------------------
    # Weight resolver
    # ------------------------------------------------------------------

    def _effective_weights(self, is_simulated: bool) -> dict:
        """When facial data is simulated (random), drop all facial weights
        and redistribute them proportionally to the three speech components."""
        if not is_simulated:
            return BASE_WEIGHTS.copy()

        # Facial components that become zero
        facial_weight = (
            BASE_WEIGHTS["eye_contact"]
            + BASE_WEIGHTS["facial_tension"]
            + BASE_WEIGHTS["head_stability"]
        )
        # Speech components that absorb the freed weight proportionally
        speech_total = (
            BASE_WEIGHTS["speech_rate"]
            + BASE_WEIGHTS["filler_words"]
            + BASE_WEIGHTS["pauses"]
        )
        factor = 1.0 + (facial_weight / speech_total)

        return {
            "speech_rate":    BASE_WEIGHTS["speech_rate"]    * factor,
            "filler_words":   BASE_WEIGHTS["filler_words"]   * factor,
            "pauses":         BASE_WEIGHTS["pauses"]          * factor,
            "eye_contact":    0.0,
            "facial_tension": 0.0,
            "head_stability": 0.0,
        }

    # ------------------------------------------------------------------
    # Component scorers (0–100, higher = more anxious)
    # ------------------------------------------------------------------

    def _score_speech_rate(self, wpm: float) -> float:
        if wpm == 0:
            return 20.0
        if SPEECH_RATE_IDEAL_LOW <= wpm <= SPEECH_RATE_IDEAL_HIGH:
            return 0.0
        elif wpm < SPEECH_RATE_IDEAL_LOW:
            return min(60.0, (SPEECH_RATE_IDEAL_LOW - wpm) * 1.2)
        else:
            return min(80.0, (wpm - SPEECH_RATE_IDEAL_HIGH) * 0.8)

    def _score_filler_words(self, filler_count: int, wpm: float) -> float:
        if filler_count == 0:
            return 0.0
        rate_factor = max(1.0, wpm / 100.0)
        normalized = filler_count / rate_factor
        # Cap per filler to prevent outlier inflation
        return min(80.0, normalized * 22.0)

    def _score_pauses(self, pause_count: int) -> float:
        if pause_count == 0:
            return 5.0
        elif pause_count <= 2:
            return 10.0
        elif pause_count <= 5:
            return 35.0
        else:
            return min(100.0, 35.0 + (pause_count - 5) * 10.0)

    def _score_eye_contact(self, eye_contact_score: float) -> float:
        return max(0.0, 100.0 - eye_contact_score)

    def _score_facial_tension(self, facial_tension_score: float) -> float:
        return min(100.0, facial_tension_score)

    def _score_head_stability(self, head_stability_score: float) -> float:
        """Low stability = high anxiety."""
        return max(0.0, 100.0 - head_stability_score)

    # ------------------------------------------------------------------
    # Level labelling
    # ------------------------------------------------------------------

    def _anxiety_level_label(self, anxiety_score: float) -> str:
        if anxiety_score <= ANXIETY_LOW_MAX:
            return "Low"
        elif anxiety_score <= ANXIETY_MODERATE_MAX:
            return "Moderate"
        else:
            return "High"

    # ------------------------------------------------------------------
    # Suggestions
    # ------------------------------------------------------------------

    def _generate_suggestions(
        self, speech_rate, filler_count, pause_count,
        eye_contact, facial_tension, head_stability,
        anxiety_level, is_simulated
    ) -> List[str]:
        suggestions = []

        if speech_rate > SPEECH_RATE_IDEAL_HIGH:
            suggestions.append(
                f"Slow down — you are speaking at ~{speech_rate:.0f} wpm. Aim for 100–150 wpm."
            )
        elif speech_rate < SPEECH_RATE_IDEAL_LOW and speech_rate > 0:
            suggestions.append("Pick up the pace — try speaking a bit faster to maintain engagement.")

        if filler_count >= 3:
            suggestions.append(
                f"Reduce filler words — detected {filler_count} filler(s). Replace with a confident pause."
            )
        elif filler_count > 0:
            suggestions.append("Minimise filler words like 'um' and 'uh' — try pausing silently instead.")

        if pause_count > 5:
            suggestions.append("Too many pauses — practise flowing more continuously through your points.")
        elif pause_count == 0:
            suggestions.append("Add intentional pauses for emphasis — they project confidence.")

        if not is_simulated:
            if eye_contact < 40:
                suggestions.append(
                    "Maintain stronger eye contact — look directly at the camera as if at your audience."
                )
            elif eye_contact < 70:
                suggestions.append("Improve eye contact by focusing more on the camera lens.")

            if facial_tension > 60:
                suggestions.append(
                    "Relax your facial muscles — try a deep breath and consciously loosen your jaw and brow."
                )
            elif facial_tension > 30:
                suggestions.append("Slight facial tension detected — smile gently to relax.")

            if head_stability < 40:
                suggestions.append(
                    "Reduce head movement — try to keep your head still and steady while speaking."
                )

        if anxiety_level == "High":
            suggestions.insert(0, "Take a deep breath. Slow down and speak from your diaphragm.")
        elif anxiety_level == "Low" and not suggestions:
            suggestions.append("Excellent performance! You are projecting confidence and clarity.")

        return suggestions[:5]

    # ------------------------------------------------------------------
    # Insufficient data
    # ------------------------------------------------------------------

    def _insufficient_data_result(self) -> dict:
        return {
            "anxiety_score":    None,
            "anxiety_level":    "Insufficient Data",
            "confidence_score": None,
            "suggestions":      [
                "No audio or video data detected. "
                "Please ensure your microphone and camera are active."
            ],
            "is_simulated":     False,
            "component_scores": {},
        }
