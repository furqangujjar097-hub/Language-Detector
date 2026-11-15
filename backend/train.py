"""Train the language detector and evaluate it on the test set."""

import pandas as pd
from sklearn.metrics import accuracy_score, classification_report

from app.detector import LanguageDetector

MODEL_PATH = "models/detector.joblib"


def main():
    train = pd.read_csv("data/train.csv")
    test = pd.read_csv("data/test.csv")

    print(f"Training on {len(train)} texts...")
    detector = LanguageDetector()
    detector.fit(train["text"].tolist(), train["language"].tolist())

    print("Evaluating on test set...")
    predictions = detector.predict_many(test["text"].tolist())
    accuracy = accuracy_score(test["language"], predictions)
    print(f"\nTest accuracy: {accuracy * 100:.2f}%\n")
    print(classification_report(test["language"], predictions, digits=3))

    detector.save(MODEL_PATH)
    print(f"Model saved to {MODEL_PATH}")

    samples = [
        "Hello, how are you today?",
        "آپ کا کیا حال ہے؟",
        "Bonjour, comment allez-vous?",
        "आप कैसे हैं?",
        "مرحبا كيف حالك",
    ]
    print("\nQuick demo:")
    for text, lang in zip(samples, detector.predict_many(samples)):
        print(f"  {text}  ->  {lang}")


if __name__ == "__main__":
    main()