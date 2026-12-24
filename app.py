import base64
import io
import os
import numpy as np
from flask import Flask, jsonify, render_template, request
from PIL import Image, ImageOps
import tensorflow as tf

app = Flask(__name__)

MODEL_PATH = os.environ.get("MODEL_PATH", os.path.join(os.path.dirname(__file__), "cnn_mnist.keras"))
model = tf.keras.models.load_model(MODEL_PATH)


def prepare_image(data_url: str) -> np.ndarray:
    """Decode base64 PNG data URL and preprocess it for the MNIST CNN model."""
    if "," in data_url:
        data_url = data_url.split(",", 1)[1]

    image_bytes = base64.b64decode(data_url)
    image = Image.open(io.BytesIO(image_bytes)).convert("L")

    # Canvas is dark digit on white background; MNIST is white digit on black.
    image = ImageOps.invert(image)
    image = image.resize((28, 28), Image.Resampling.LANCZOS)

    arr = np.asarray(image, dtype=np.float32) / 255.0

    input_shape = model.input_shape
    if isinstance(input_shape, list):
        input_shape = input_shape[0]

    if len(input_shape) == 4 and input_shape[-1] == 1:
        arr = arr.reshape(1, 28, 28, 1)
    elif len(input_shape) == 4 and input_shape[1] == 1:
        arr = arr.reshape(1, 1, 28, 28)
    else:
        arr = arr.reshape(1, 28, 28)

    return arr


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/health")
def health():
    return jsonify({"status": "ok"}), 200


@app.route("/predict", methods=["POST"])
def predict():
    try:
        payload = request.get_json(silent=True) or {}
        image_data = payload.get("image")

        if not image_data:
            return jsonify({"error": "Draw a digit before predicting."}), 400

        input_tensor = prepare_image(image_data)
        preds = model.predict(input_tensor, verbose=0)[0]

        digit = int(np.argmax(preds))
        confidence = round(float(np.max(preds)) * 100.0, 1)

        return jsonify({"digit": digit, "confidence": confidence})

    except Exception as exc:
        app.logger.exception("Prediction failed")
        return jsonify({"error": str(exc)}), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
