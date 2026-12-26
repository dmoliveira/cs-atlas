"""Local narration shared by lesson introductions and video commentaries."""
from kokoro_onnx import Kokoro
import onnxruntime as ort

def load_voice(root):
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    options.add_session_config_entry("session.intra_op.allow_spinning", "0")
    session = ort.InferenceSession(
        str(root / "kokoro-v1.0.int8.onnx"), sess_options=options,
        providers=["CPUExecutionProvider"]
    )
    return Kokoro.from_session(session, str(root / "voices-v1.0.bin"))
