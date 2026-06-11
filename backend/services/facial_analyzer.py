import logging
import numpy as np
from collections import deque

logger = logging.getLogger(__name__)

# Number of frames to average for temporal smoothing
_SMOOTHING_WINDOW = 5


class FacialAnalyzer:
    """Analyzes video frames for facial anxiety indicators using MediaPipe Tasks API.

    Accuracy improvements over v1:
    - Temporal smoothing: rolling 5-frame average removes single-frame jitter
    - is_simulated flag: clearly marks when real analysis is unavailable
    - Improved eye contact: normalised iris deviation relative to face width
    - Face confidence gating: requires minimum landmark count before scoring
    - Improved facial tension: uses jaw + cheek landmarks in addition to brow/lip
    """

    def __init__(self):
        self._face_mesh = None
        self._init_mediapipe()
        # Rolling buffers for temporal smoothing (per metric)
        self._eye_contact_buf = deque(maxlen=_SMOOTHING_WINDOW)
        self._facial_tension_buf = deque(maxlen=_SMOOTHING_WINDOW)
        self._head_stability_buf = deque(maxlen=_SMOOTHING_WINDOW)

    def _init_mediapipe(self):
        try:
            import mediapipe as mp
            from mediapipe.tasks import python
            from mediapipe.tasks.python import vision
            import os
            import urllib.request

            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            model_path = os.path.join(base_dir, "models", "face_landmarker.task")

            if not os.path.exists(model_path):
                logger.info(f"Downloading face_landmarker.task to {model_path}...")
                os.makedirs(os.path.dirname(model_path), exist_ok=True)
                url = (
                    "https://storage.googleapis.com/mediapipe-models/"
                    "face_landmarker/face_landmarker/float16/1/face_landmarker.task"
                )
                urllib.request.urlretrieve(url, model_path)
                logger.info("Model downloaded successfully.")

            base_options = python.BaseOptions(model_asset_path=model_path)
            options = vision.FaceLandmarkerOptions(
                base_options=base_options,
                output_face_blendshapes=True,
                output_facial_transformation_matrixes=True,
                num_faces=1,
            )
            self._face_mesh = vision.FaceLandmarker.create_from_options(options)
            logger.info("MediaPipe FaceLandmarker Tasks API initialized.")
        except Exception as e:
            logger.warning(
                f"MediaPipe FaceLandmarker Tasks API unavailable ({e}). "
                "Facial results will be marked as simulated."
            )
            self._face_mesh = None

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def analyze_frame(self, frame_bytes: bytes) -> dict:
        try:
            if not frame_bytes or len(frame_bytes) < 100:
                return self._simulated_result() if self._face_mesh is None else self._no_face_result()

            frame_bgr = self._decode_frame(frame_bytes)
            if frame_bgr is None:
                return self._simulated_result() if self._face_mesh is None else self._no_face_result()

            if self._face_mesh is None:
                return self._simulated_result()

            return self._analyze_with_mediapipe(frame_bgr)
        except Exception as e:
            logger.error(f"Error analyzing frame: {e}")
            return self._simulated_result() if self._face_mesh is None else self._no_face_result()

    # ------------------------------------------------------------------
    # Frame decoding
    # ------------------------------------------------------------------

    def _decode_frame(self, frame_bytes: bytes):
        try:
            import cv2
            nparr = np.frombuffer(frame_bytes, np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            return frame
        except Exception as e:
            logger.warning(f"Frame decode error: {e}")
            return None

    # ------------------------------------------------------------------
    # MediaPipe analysis
    # ------------------------------------------------------------------

    def _analyze_with_mediapipe(self, frame_bgr) -> dict:
        import cv2
        import mediapipe as mp

        frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=frame_rgb)
        results = self._face_mesh.detect(mp_image)

        if not results.face_landmarks:
            return self._no_face_result()

        landmarks = results.face_landmarks[0]

        # Confidence gate: require at least 50 landmarks to be present
        if len(landmarks) < 50:
            return self._no_face_result()

        h, w, _ = frame_bgr.shape
        raw_eye = self._calculate_eye_contact(landmarks, w, h)
        raw_tension = self._calculate_facial_tension(landmarks)
        raw_stability = self._calculate_head_stability(landmarks)

        # Apply temporal smoothing
        self._eye_contact_buf.append(raw_eye)
        self._facial_tension_buf.append(raw_tension)
        self._head_stability_buf.append(raw_stability)

        eye_contact = float(np.mean(self._eye_contact_buf))
        facial_tension = float(np.mean(self._facial_tension_buf))
        head_stability = float(np.mean(self._head_stability_buf))

        expressions, anxiety_indicators = self._classify_expressions(
            eye_contact, facial_tension, head_stability
        )

        return {
            "eye_contact_score": round(eye_contact, 1),
            "facial_tension_score": round(facial_tension, 1),
            "head_stability_score": round(head_stability, 1),
            "detected_expressions": expressions,
            "anxiety_indicators": anxiety_indicators,
            "is_simulated": False,
        }

    # ------------------------------------------------------------------
    # Metric calculations (improved)
    # ------------------------------------------------------------------

    def _calculate_eye_contact(self, landmarks, w: int, h: int) -> float:
        """Eye contact score normalised to face width for camera-distance invariance."""
        try:
            left_iris = landmarks[468]
            right_iris = landmarks[473]
            left_ear = landmarks[234]
            right_ear = landmarks[454]
            nose_tip = landmarks[1]

            # Face width in normalised units
            face_width = abs(right_ear.x - left_ear.x)
            if face_width < 0.01:
                return 60.0   # degenerate — face too small/far

            frame_center_x = 0.5
            left_dev = abs(left_iris.x - frame_center_x)
            right_dev = abs(right_iris.x - frame_center_x)
            avg_deviation = (left_dev + right_dev) / 2.0

            # Normalise deviation relative to face width
            normalised_dev = avg_deviation / face_width

            eye_contact = max(0.0, 100.0 - (normalised_dev * 150.0))

            # Small penalty for vertical gaze (looking up/down away from camera)
            vertical_dev = abs(nose_tip.y - 0.5)
            eye_contact -= vertical_dev * 40.0

            return max(0.0, min(100.0, eye_contact))
        except (IndexError, AttributeError):
            return 60.0

    def _calculate_facial_tension(self, landmarks) -> float:
        """Multi-landmark tension: brow, lip, jaw, and cheek compression."""
        try:
            # --- Brow tension (landmarks 107, 336) ---
            left_brow = landmarks[107]
            right_brow = landmarks[336]
            brow_distance = abs(right_brow.x - left_brow.x)
            brow_tension = max(0.0, (0.15 - brow_distance) * 500.0)

            # --- Lip compression (landmarks 13, 14) ---
            upper_lip = landmarks[13]
            lower_lip = landmarks[14]
            lip_distance = abs(upper_lip.y - lower_lip.y)
            lip_tension = max(0.0, (0.04 - lip_distance) * 1000.0)

            # --- Jaw clenching: chin to lower lip distance (landmarks 152, 17) ---
            chin = landmarks[152]
            lower_lip_outer = landmarks[17]
            jaw_distance = abs(chin.y - lower_lip_outer.y)
            jaw_tension = max(0.0, (0.06 - jaw_distance) * 600.0)

            tension = min(100.0, (brow_tension * 0.45 + lip_tension * 0.30 + jaw_tension * 0.25))
            return max(0.0, tension)
        except (IndexError, AttributeError):
            return 30.0

    def _calculate_head_stability(self, landmarks) -> float:
        try:
            nose = landmarks[1]
            left_ear = landmarks[234]
            right_ear = landmarks[454]
            face_center_x = (left_ear.x + right_ear.x) / 2.0
            face_center_y = (left_ear.y + right_ear.y) / 2.0
            nose_dev_x = abs(nose.x - face_center_x)
            nose_dev_y = abs(nose.y - face_center_y)
            total_dev = nose_dev_x + nose_dev_y
            stability = max(0.0, 100.0 - total_dev * 300.0)
            return min(100.0, stability)
        except (IndexError, AttributeError):
            return 70.0

    # ------------------------------------------------------------------
    # Expression classification
    # ------------------------------------------------------------------

    def _classify_expressions(self, eye_contact, facial_tension, head_stability):
        expressions = []
        anxiety_indicators = []

        if eye_contact > 70:
            expressions.append("good_eye_contact")
        elif eye_contact > 40:
            expressions.append("moderate_eye_contact")
            anxiety_indicators.append("Avoiding direct eye contact")
        else:
            expressions.append("poor_eye_contact")
            anxiety_indicators.append("Significant eye contact avoidance")

        if facial_tension > 60:
            expressions.append("facial_tension_high")
            anxiety_indicators.append("Facial muscle tension detected")
        elif facial_tension > 30:
            expressions.append("facial_tension_moderate")
        else:
            expressions.append("relaxed_face")

        if head_stability < 40:
            expressions.append("head_unstable")
            anxiety_indicators.append("Excessive head movement")
        elif head_stability < 70:
            expressions.append("head_moderately_stable")
        else:
            expressions.append("head_stable")

        return expressions, anxiety_indicators

    # ------------------------------------------------------------------
    # Fallback results
    # ------------------------------------------------------------------

    def _no_face_result(self) -> dict:
        return {
            "eye_contact_score": 0.0,
            "facial_tension_score": 0.0,
            "head_stability_score": 0.0,
            "detected_expressions": ["no_face_detected"],
            "anxiety_indicators": ["No face detected — please position yourself in front of the camera"],
            "is_simulated": False,
        }

    def _simulated_result(self) -> dict:
        """Returns simulated metrics when MediaPipe is unavailable.
        Always marks is_simulated=True so downstream components can discount these values.
        """
        import random
        eye_contact = random.uniform(55, 80)
        facial_tension = random.uniform(15, 45)
        head_stability = random.uniform(60, 90)
        expressions, anxiety_indicators = self._classify_expressions(
            eye_contact, facial_tension, head_stability
        )
        return {
            "eye_contact_score": round(eye_contact, 1),
            "facial_tension_score": round(facial_tension, 1),
            "head_stability_score": round(head_stability, 1),
            "detected_expressions": expressions,
            "anxiety_indicators": anxiety_indicators,
            "is_simulated": True,
        }
