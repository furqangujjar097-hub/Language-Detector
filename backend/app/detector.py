"""Language detector: Naive Bayes on character n-grams, with incremental learning."""

import joblib
import numpy as np
from sklearn.feature_extraction.text import HashingVectorizer

N_FEATURES = 2 ** 18
ALPHA = 0.1

LANGUAGE_NAMES = {
    "ar": "Arabic", "bg": "Bulgarian", "de": "German", "el": "Greek",
    "en": "English", "es": "Spanish", "fr": "French", "hi": "Hindi",
    "it": "Italian", "ja": "Japanese", "nl": "Dutch", "pl": "Polish",
    "pt": "Portuguese", "ru": "Russian", "sw": "Swahili", "th": "Thai",
    "tr": "Turkish", "ur": "Urdu", "vi": "Vietnamese", "zh": "Chinese",
}


def _letters(text):
    return [c for c in text.lower() if c.isalpha()]


class LanguageDetector:
    def __init__(self):
        self.vectorizer = HashingVectorizer(
            analyzer="char_wb",
            ngram_range=(1, 4),
            n_features=N_FEATURES,
            alternate_sign=False,
            norm=None,
            lowercase=True,
        )
        self.counts = {}
        self.doc_counts = {}
        self.seen_chars = set()
        self.languages = []
        self._log_probs = None
        self._log_priors = None

    def fit(self, texts, labels):
        """Train from scratch on many labeled texts."""
        features = self.vectorizer.transform(texts)
        labels = np.asarray(labels)
        for lang in np.unique(labels):
            rows = np.where(labels == lang)[0]
            self._add_counts(str(lang), features[rows])
        for text in texts:
            self.seen_chars.update(_letters(text))
        self._refresh()

    def learn(self, language, texts, weight=20.0):
        """Teach the model a new (or existing) language from a few texts."""
        features = self.vectorizer.transform(texts)
        self._add_counts(language, features * weight)
        for text in texts:
            self.seen_chars.update(_letters(text))
        self._refresh()

    def _add_counts(self, language, features):
        summed = np.asarray(features.sum(axis=0)).ravel().astype(np.float32)
        if language in self.counts:
            self.counts[language] += summed
            self.doc_counts[language] += features.shape[0]
        else:
            self.counts[language] = summed
            self.doc_counts[language] = features.shape[0]

    def _refresh(self):
        self.languages = sorted(self.counts)
        counts = np.vstack([self.counts[lang] for lang in self.languages])
        totals = counts.sum(axis=1, keepdims=True)
        self._log_probs = np.log(
            (counts + ALPHA) / (totals + ALPHA * N_FEATURES)
        ).astype(np.float32)
        self._log_priors = np.full(len(self.languages), -np.log(len(self.languages)))

    def _raw_scores(self, texts):
        features = self.vectorizer.transform(texts)
        return np.asarray(features @ self._log_probs.T), features

    def predict_many(self, texts):
        raw, _ = self._raw_scores(texts)
        best = np.argmax(raw + self._log_priors, axis=1)
        return [self.languages[i] for i in best]

    def predict(self, text):
        return self.predict_many([text])[0]

    def predict_with_confidence(self, text, min_avg_loglik=-9.0, min_char_coverage=0.8):
        raw, features = self._raw_scores([text])
        raw = raw.ravel()
        scores = raw + self._log_priors

        shifted = scores - scores.max()
        probs = np.exp(shifted)
        probs /= probs.sum()
        order = np.argsort(probs)[::-1][:5]
        top = [
            {"language": self.languages[i], "probability": float(probs[i])}
            for i in order
        ]

        total_ngrams = float(features.sum())
        avg_loglik = float(raw.max() / total_ngrams) if total_ngrams > 0 else -999.0

        letters = _letters(text)
        if letters:
            known = sum(1 for c in letters if c in self.seen_chars)
            char_coverage = known / len(letters)
        else:
            char_coverage = 0.0

        is_unknown = bool(
            char_coverage < min_char_coverage or avg_loglik < min_avg_loglik
        )
        return {
            "top": top,
            "avg_loglik": avg_loglik,
            "char_coverage": char_coverage,
            "is_unknown": is_unknown,
        }

    def save(self, path):
        joblib.dump(
            {
                "counts": self.counts,
                "doc_counts": self.doc_counts,
                "seen_chars": self.seen_chars,
            },
            path,
            compress=3,
        )

    @classmethod
    def load(cls, path):
        data = joblib.load(path)
        detector = cls()
        detector.counts = data["counts"]
        detector.doc_counts = data["doc_counts"]
        detector.seen_chars = data.get("seen_chars", set())
        detector._refresh()
        return detector
