from app.detector import LanguageDetector

detector = LanguageDetector.load("models/detector.joblib")

samples = [
    ("english-1", "Hello, how are you today?"),
    ("english-2", "The weather is very nice and I would like to go for a walk."),
    ("urdu", "آپ کا کیا حال ہے؟"),
    ("french", "Bonjour, comment allez-vous aujourd'hui mon ami?"),
    ("tagalog-1", "Kamusta ka na? Masaya akong makita ka."),
    ("tagalog-2", "Magandang umaga po, saan po kayo pupunta ngayon?"),
    ("amharic", "ሰላም እንዴት ነህ? ደህና ነህ?"),
    ("gibberish-1", "xqzv kjhg wpl mnbv"),
    ("gibberish-2", "asdf qwer zxcv tyui ghjk"),
]

for label, text in samples:
    r = detector.predict_with_confidence(text)
    best = r["top"][0]["language"]
    print(f"{label:12} best={best:3} avg_loglik={r['avg_loglik']:7.2f} "
          f"char_cov={r['char_coverage']:.2f} unknown={r['is_unknown']}")