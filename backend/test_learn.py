from app.detector import LanguageDetector

detector = LanguageDetector.load("models/detector.joblib")

tests = [
    ("tagalog-1", "Kamusta ka na? Masaya akong makita ka."),
    ("tagalog-2", "Magandang umaga po, saan po kayo pupunta ngayon?"),
    ("english", "Hello, how are you today?"),
    ("gibberish", "asdf qwer zxcv tyui ghjk"),
]


def show(title):
    print(title)
    for label, text in tests:
        r = detector.predict_with_confidence(text)
        best = r["top"][0]["language"]
        print(f"  {label:10} best={best:3} unknown={r['is_unknown']}")


show("BEFORE learning:")

tagalog_examples = [
    "Magandang umaga sa inyong lahat.",
    "Salamat po sa inyong tulong.",
    "Saan ka pupunta ngayong gabi?",
    "Gusto kong kumain ng masarap na adobo.",
    "Mahal na mahal kita at ang aking pamilya.",
    "Kumusta ang iyong araw sa trabaho?",
    "Maraming tao ang pumunta sa palengke kanina.",
    "Ang bata ay naglalaro sa labas ng bahay.",
    "Pupunta kami sa Maynila bukas ng umaga.",
    "Hindi ko alam kung ano ang gagawin ko ngayon.",
]
detector.learn("tl", tagalog_examples)

print()
show("AFTER learning Tagalog (tl):")