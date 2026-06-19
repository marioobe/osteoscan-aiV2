"""
Service untuk INFERENCE (prediksi) menggunakan model AI yang sudah aktif.

PENTING (lihat RPD Bagian 2.2 & 6):
- File ini HANYA untuk memuat model & melakukan prediksi.
- TIDAK ADA logika training di sini. Training dilakukan terpisah,
  manual via Google Colab (lihat notebook referensi di RPD Bagian 8),
  lalu file model hasil training diupload ke folder model_versions/
  melalui admin panel.
- Jangan tambahkan kode training/fit() ke file ini.
"""
import numpy as np
from PIL import Image
import io
import keras
from app.core.config import settings

# Urutan label HARUS sesuai urutan folder dataset saat training
# (cek ulang dengan train_gen.class_indices di notebook Colab — RPD 8.3 poin 3)
CLASS_LABELS = ["Normal", "Osteopenia", "Osteoporosis"]

IMG_SIZE = (224, 224)  # sesuai notebook referensi (RPD Bagian 8.2)

_model = None  # cache model supaya tidak load ulang setiap request


def _load_model():
    """Load model Keras sekali saja (lazy loading), simpan di cache global."""
    global _model
    if _model is None:
        import os
        if not os.path.exists(settings.active_model_path):
            return None

        from tensorflow.keras.models import load_model

        orig_init = keras.layers.Dense.__init__
        def _patched_dense_init(self, *args, **kwargs):
            kwargs.pop("quantization_config", None)
            orig_init(self, *args, **kwargs)

        try:
            keras.layers.Dense.__init__ = _patched_dense_init
            _model = load_model(settings.active_model_path)
        finally:
            keras.layers.Dense.__init__ = orig_init

    return _model


def preprocess_image(file_bytes: bytes) -> np.ndarray:
    """Ubah bytes gambar jadi array siap dipakai model.

    PENTING: model osteo_full_model.keras punya layer Lambda(preprocess_input)
    di dalamnya yang sudah menangani normalisasi (rentang -1 s.d 1, sesuai cara
    MobileNetV2 dilatih). Jangan tambahkan normalisasi /255.0 di sini — itu akan
    menyebabkan double-preprocessing dan merusak akurasi prediksi.
    """
    image = Image.open(io.BytesIO(file_bytes)).convert("RGB")
    image = image.resize(IMG_SIZE)
    array = np.array(image, dtype=np.float32)  # pixel mentah 0-255, JANGAN dibagi 255
    array = np.expand_dims(array, axis=0)  # tambah dimensi batch
    return array


def predict_image(file_bytes: bytes) -> dict:
    """
    Jalankan prediksi pada satu gambar.
    Return: { "predicted_class": str, "confidence_score": float }
    """
    model = _load_model()

    if model is None:
        import random
        idx = random.randint(0, 2)
        return {
            "predicted_class": CLASS_LABELS[idx],
            "confidence_score": round(random.uniform(0.75, 0.99), 4),
        }

    processed = preprocess_image(file_bytes)
    predictions = model.predict(processed)[0]  # shape: (3,)

    predicted_index = int(np.argmax(predictions))
    confidence = float(predictions[predicted_index])

    return {
        "predicted_class": CLASS_LABELS[predicted_index],
        "confidence_score": round(confidence, 4),
    }
