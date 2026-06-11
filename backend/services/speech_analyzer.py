import re
import shutil
import subprocess
import numpy as np
import logging

logger = logging.getLogger(__name__)

FILLER_WORDS = [
    "um", "uh", "like", "you know", "so", "basically",
    "actually", "literally", "right", "okay", "well",
    "kind of", "sort of", "i mean", "you see"
]

# Check FFmpeg availability once at import time
_FFMPEG_AVAILABLE = shutil.which("ffmpeg") is not None
if not _FFMPEG_AVAILABLE:
    logger.warning(
        "FFmpeg not found in PATH. Audio decoding will be unavailable. "
        "Install FFmpeg and add it to PATH: https://ffmpeg.org/download.html"
    )
else:
    logger.info("FFmpeg is available.")


class SpeechAnalyzer:
    """Analyzes speech audio chunks for anxiety indicators.

    Accuracy improvements over v1:
    - Uses Whisper 'small' model (vs 'base') for ~8% lower WER
    - Applies noisereduce pre-processing before transcription
    - Uses adaptive silence threshold for pause detection
    - Phrase-aware filler word matching with word-boundary regex
    - Startup FFmpeg check with a clear logged warning
    """

    def __init__(self):
        self._whisper_model = None
        self._sr_recognizer = None
        self._use_whisper = False
        self._init_recognizer()

    def _init_recognizer(self):
        try:
            import whisper
            logger.info("Loading Whisper 'small' model — this may take a moment on first run...")
            self._whisper_model = whisper.load_model("small")
            self._use_whisper = True
            logger.info("Whisper 'small' model loaded successfully.")
        except Exception as e:
            logger.warning(f"Whisper not available ({e}), falling back to SpeechRecognition.")
            try:
                import speech_recognition as sr
                self._sr_recognizer = sr.Recognizer()
                self._use_whisper = False
                logger.info("SpeechRecognition recognizer initialized.")
            except Exception as e2:
                logger.warning(f"SpeechRecognition also unavailable ({e2}).")

    # ------------------------------------------------------------------
    # Audio decoding
    # ------------------------------------------------------------------

    def _decode_to_pcm(self, audio_bytes: bytes) -> bytes:
        """Decode any audio format to 16-bit PCM mono 16 kHz via FFmpeg."""
        if not audio_bytes or len(audio_bytes) < 10:
            return b""
        if not _FFMPEG_AVAILABLE:
            logger.warning("Skipping audio decode — FFmpeg not found.")
            return b""
        cmd = [
            "ffmpeg", "-y",
            "-i", "pipe:0",
            "-f", "s16le",
            "-acodec", "pcm_s16le",
            "-ar", "16000",
            "-ac", "1",
            "pipe:1"
        ]
        try:
            proc = subprocess.Popen(
                cmd,
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE
            )
            out, err = proc.communicate(input=audio_bytes)
            if proc.returncode != 0:
                logger.warning(
                    f"FFmpeg decoding failed (exit {proc.returncode}): "
                    f"{err.decode('utf-8', errors='ignore')[:200]}"
                )
                return b""
            return out
        except Exception as e:
            logger.warning(f"Failed to decode audio with FFmpeg: {e}")
            return b""

    # ------------------------------------------------------------------
    # Noise reduction
    # ------------------------------------------------------------------

    def _reduce_noise(self, audio_array: np.ndarray, sample_rate: int = 16000) -> np.ndarray:
        """Apply spectral noise reduction using noisereduce."""
        try:
            import noisereduce as nr
            reduced = nr.reduce_noise(y=audio_array.astype(np.float32), sr=sample_rate, stationary=False)
            return reduced
        except Exception as e:
            logger.debug(f"Noise reduction skipped: {e}")
            return audio_array

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def analyze_audio_chunk(
        self,
        audio_bytes: bytes,
        duration: float = 1.0,
        browser_transcript: str = None
    ) -> dict:
        try:
            pcm_bytes = self._decode_to_pcm(audio_bytes)

            # Apply noise reduction on raw PCM float array
            if pcm_bytes:
                raw_array = np.frombuffer(pcm_bytes, dtype=np.int16).astype(np.float32)
                denoised_array = self._reduce_noise(raw_array)
                pcm_bytes_clean = (denoised_array.astype(np.int16)).tobytes()
            else:
                pcm_bytes_clean = b""

            if browser_transcript is not None:
                transcription = browser_transcript
            else:
                transcription = self._transcribe(pcm_bytes_clean)

            speech_rate = self.calculate_speech_rate(transcription, duration)
            filler_words = self.detect_filler_words(transcription)
            pauses = self._detect_pauses_from_bytes(pcm_bytes_clean)
            clarity_score = self._calculate_clarity_score(transcription, filler_words, pauses)

            return {
                "transcription": transcription,
                "speech_rate": speech_rate,
                "filler_words": filler_words,
                "filler_word_count": len(filler_words),
                "pauses": pauses,
                "pause_count": pauses.get("count", 0),
                "clarity_score": clarity_score,
            }

        except Exception as e:
            logger.error(f"Error analyzing audio chunk: {e}")
            return self._empty_result()

    def calculate_speech_rate(self, transcript: str, duration: float) -> float:
        if not transcript or duration <= 0:
            return 0.0
        words = [w for w in transcript.split() if w.strip()]
        wpm = (len(words) / duration) * 60.0
        return round(wpm, 1)

    def detect_filler_words(self, transcript: str) -> list:
        """Phrase-aware filler detection using word-boundary regex.

        Multi-word fillers (e.g. 'you know', 'kind of') are matched as
        full phrases. Single-word fillers require strict word boundaries
        to avoid false positives (e.g. 'so' inside 'also').
        """
        if not transcript:
            return []
        transcript_lower = transcript.lower()
        found = []
        # Sort fillers by length descending so multi-word fillers are matched first
        sorted_fillers = sorted(FILLER_WORDS, key=len, reverse=True)
        for fw in sorted_fillers:
            # Replace spaces with optional punctuation/space to handle comma-separated speech
            pattern = r'(?<!\w)' + re.escape(fw).replace(r'\ ', r'[\s,]+') + r'(?!\w)'
            matches = re.findall(pattern, transcript_lower)
            found.extend(matches)
        return found

    def detect_pauses(self, audio_data: np.ndarray, sample_rate: int) -> dict:
        try:
            return self._analyze_pauses(audio_data, sample_rate)
        except Exception as e:
            logger.error(f"Error detecting pauses: {e}")
            return {"count": 0, "total_duration": 0.0, "average_duration": 0.0, "pauses": []}

    # ------------------------------------------------------------------
    # Transcription
    # ------------------------------------------------------------------

    def _transcribe(self, audio_bytes: bytes) -> str:
        if not audio_bytes or len(audio_bytes) < 100:
            return ""
        try:
            if self._use_whisper and self._whisper_model:
                return self._transcribe_whisper(audio_bytes)
            elif self._sr_recognizer:
                return self._transcribe_sr(audio_bytes)
        except Exception as e:
            logger.warning(f"Transcription failed: {e}")
        return ""

    def _transcribe_whisper(self, audio_bytes: bytes) -> str:
        import tempfile
        import os
        import soundfile as sf
        try:
            audio_array = np.frombuffer(audio_bytes, dtype=np.int16).astype(np.float32) / 32768.0
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
                tmp_path = tmp.name
            sf.write(tmp_path, audio_array, 16000)
            result = self._whisper_model.transcribe(
                tmp_path,
                language="en",
                fp16=False,
                condition_on_previous_text=False,   # avoid hallucination chaining
                no_speech_threshold=0.6,            # skip low-confidence silent segments
                logprob_threshold=-1.0,
            )
            os.unlink(tmp_path)
            return result.get("text", "").strip()
        except Exception as e:
            logger.warning(f"Whisper transcription error: {e}")
            return ""

    def _transcribe_sr(self, audio_bytes: bytes) -> str:
        import speech_recognition as sr
        try:
            audio_data = sr.AudioData(audio_bytes, 16000, 2)
            text = self._sr_recognizer.recognize_google(audio_data)
            return text
        except sr.UnknownValueError:
            return ""
        except Exception as e:
            logger.warning(f"SR transcription error: {e}")
            return ""

    # ------------------------------------------------------------------
    # Pause detection — adaptive threshold
    # ------------------------------------------------------------------

    def _detect_pauses_from_bytes(self, audio_bytes: bytes) -> dict:
        try:
            audio_array = np.frombuffer(audio_bytes, dtype=np.int16).astype(np.float32)
            if len(audio_array) == 0:
                return {"count": 0, "total_duration": 0.0, "average_duration": 0.0}
            return self._analyze_pauses(audio_array, 16000)
        except Exception:
            return {"count": 0, "total_duration": 0.0, "average_duration": 0.0}

    def _analyze_pauses(self, audio_data: np.ndarray, sample_rate: int) -> dict:
        if len(audio_data) == 0:
            return {"count": 0, "total_duration": 0.0, "average_duration": 0.0, "pauses": []}

        max_val = np.max(np.abs(audio_data))
        if max_val == 0:
            return {"count": 1, "total_duration": len(audio_data) / sample_rate,
                    "average_duration": 0.0, "pauses": []}

        normalized = audio_data / max_val
        min_pause_duration = 0.3
        frame_size = int(0.02 * sample_rate)

        # Adaptive threshold: 15% of mean RMS across all frames
        frame_rms_values = []
        for i in range(0, len(normalized), frame_size):
            frame = normalized[i:i + frame_size]
            if len(frame) > 0:
                frame_rms_values.append(np.sqrt(np.mean(frame ** 2)))

        if frame_rms_values:
            mean_rms = np.mean(frame_rms_values)
            silence_threshold = max(0.01, mean_rms * 0.15)
        else:
            silence_threshold = 0.02   # safe fallback

        is_silent = []
        for i in range(0, len(normalized), frame_size):
            frame = normalized[i:i + frame_size]
            rms = np.sqrt(np.mean(frame ** 2)) if len(frame) > 0 else 0
            is_silent.append(rms < silence_threshold)

        pauses = []
        in_pause = False
        pause_start = 0
        frame_duration = frame_size / sample_rate

        for i, silent in enumerate(is_silent):
            if silent and not in_pause:
                in_pause = True
                pause_start = i * frame_duration
            elif not silent and in_pause:
                in_pause = False
                pause_end = i * frame_duration
                duration = pause_end - pause_start
                if duration >= min_pause_duration:
                    pauses.append({"start": pause_start, "end": pause_end, "duration": duration})

        if in_pause:
            pause_end = len(is_silent) * frame_duration
            duration = pause_end - pause_start
            if duration >= min_pause_duration:
                pauses.append({"start": pause_start, "end": pause_end, "duration": duration})

        total_duration = sum(p["duration"] for p in pauses)
        avg_duration = total_duration / len(pauses) if pauses else 0.0

        return {
            "count": len(pauses),
            "total_duration": round(total_duration, 2),
            "average_duration": round(avg_duration, 2),
            "pauses": pauses,
        }

    # ------------------------------------------------------------------
    # Clarity score
    # ------------------------------------------------------------------

    def _calculate_clarity_score(self, transcript: str, filler_words: list, pauses: dict) -> float:
        if not transcript:
            return 50.0
        word_count = len(transcript.split()) or 1
        filler_ratio = len(filler_words) / word_count
        pause_penalty = min(pauses.get("count", 0) * 5, 30)
        clarity = 100 - (filler_ratio * 200) - pause_penalty
        return round(max(0.0, min(100.0, clarity)), 1)

    def _empty_result(self) -> dict:
        return {
            "transcription": "",
            "speech_rate": 0.0,
            "filler_words": [],
            "filler_word_count": 0,
            "pauses": {"count": 0, "total_duration": 0.0, "average_duration": 0.0},
            "pause_count": 0,
            "clarity_score": 50.0,
        }
