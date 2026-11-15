export const LANGS = [
  { code: "ar", name: "Arabic", native: "العربية", hello: "مرحبا", script: "Arabic", family: "Afro-Asiatic" },
  { code: "bg", name: "Bulgarian", native: "български", hello: "Здравейте", script: "Cyrillic", family: "Indo-European" },
  { code: "de", name: "German", native: "Deutsch", hello: "Hallo", script: "Latin", family: "Indo-European" },
  { code: "el", name: "Greek", native: "Ελληνικά", hello: "Γειά σου", script: "Greek", family: "Indo-European" },
  { code: "en", name: "English", native: "English", hello: "Hello", script: "Latin", family: "Indo-European" },
  { code: "es", name: "Spanish", native: "Español", hello: "Hola", script: "Latin", family: "Indo-European" },
  { code: "fr", name: "French", native: "Français", hello: "Bonjour", script: "Latin", family: "Indo-European" },
  { code: "hi", name: "Hindi", native: "हिन्दी", hello: "नमस्ते", script: "Devanagari", family: "Indo-European" },
  { code: "it", name: "Italian", native: "Italiano", hello: "Ciao", script: "Latin", family: "Indo-European" },
  { code: "ja", name: "Japanese", native: "日本語", hello: "こんにちは", script: "Kanji and Kana", family: "Japonic" },
  { code: "nl", name: "Dutch", native: "Nederlands", hello: "Hallo", script: "Latin", family: "Indo-European" },
  { code: "pl", name: "Polish", native: "Polski", hello: "Cześć", script: "Latin", family: "Indo-European" },
  { code: "pt", name: "Portuguese", native: "Português", hello: "Olá", script: "Latin", family: "Indo-European" },
  { code: "ru", name: "Russian", native: "Русский", hello: "Привет", script: "Cyrillic", family: "Indo-European" },
  { code: "sw", name: "Swahili", native: "Kiswahili", hello: "Hujambo", script: "Latin", family: "Niger-Congo" },
  { code: "th", name: "Thai", native: "ไทย", hello: "สวัสดี", script: "Thai", family: "Kra-Dai" },
  { code: "tr", name: "Turkish", native: "Türkçe", hello: "Merhaba", script: "Latin", family: "Turkic" },
  { code: "ur", name: "Urdu", native: "اردو", hello: "السلام علیکم", script: "Arabic (Nastaliq)", family: "Indo-European" },
  { code: "vi", name: "Vietnamese", native: "Tiếng Việt", hello: "Xin chào", script: "Latin", family: "Austroasiatic" },
  { code: "zh", name: "Chinese", native: "中文", hello: "你好", script: "Han", family: "Sino-Tibetan" },
];

export const WORDS = LANGS.map((l) => l.hello);

export const SAMPLES = [
  { label: "English", text: "The weather is beautiful today and I feel great." },
  { label: "French", text: "Bonjour, comment allez-vous aujourd'hui mon ami ?" },
  { label: "Spanish", text: "Me encanta viajar y conocer nuevas culturas." },
  { label: "German", text: "Ich lerne jeden Tag etwas Neues über Computer." },
  { label: "Urdu", text: "آپ کا کیا حال ہے؟ مجھے امید ہے کہ آپ ٹھیک ہیں۔" },
  { label: "Hindi", text: "मुझे नई भाषाएँ सीखना बहुत पसंद है।" },
  { label: "Arabic", text: "أحب تعلم اللغات الجديدة كل يوم." },
];
