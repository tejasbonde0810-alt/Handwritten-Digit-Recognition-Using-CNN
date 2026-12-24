# Handwritten Digit Recognition Using CNN (Santa's Digit Lab)

CNN-powered Handwritten Digit Recognizer — Flask + MNIST.

## Setup
1. Put your trained `cnn_mnist.keras` file in this project folder (next to `app.py`).
2. Create and activate a virtual environment.
3. Install dependencies:
   `pip install -r requirements.txt`
4. Start the app:
   `python app.py`
5. Open `http://127.0.0.1:5000` in your browser.

## AWS Deployment
See [DEPLOY_AWS.md](DEPLOY_AWS.md) for EC2 + Docker deployment steps.

## Notes
- The browser canvas sends a PNG drawing to Flask.
- Flask converts it to grayscale, inverts it to MNIST's white-digit-on-black format, resizes to 28×28, normalizes to 0–1, and predicts.
- The app supports common CNN input shapes `(None, 28, 28, 1)`, `(None, 1, 28, 28)`, and `(None, 28, 28)`.
- If your model was trained with a different preprocessing pipeline, update `prepare_image()` to match it exactly.
