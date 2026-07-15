export interface VocabWord {
  id: string;
  arabic: string;
  english: string;
  transliteration: string;
  category: string;
  difficulty: 'beginner' | 'intermediate';
}

export const VOCABULARY: VocabWord[] = [
  // Greetings & Expressions
  { id: 'v1', arabic: 'مَرحَباً', english: 'Hello', transliteration: 'marḥaban', category: 'greetings', difficulty: 'beginner' },
  { id: 'v2', arabic: 'السَّلامُ عَلَيكُم', english: 'Peace be upon you', transliteration: 'as-salāmu ʿalaykum', category: 'greetings', difficulty: 'beginner' },
  { id: 'v3', arabic: 'وَعَلَيكُمُ السَّلام', english: 'And upon you peace', transliteration: 'wa-ʿalaykumu s-salām', category: 'greetings', difficulty: 'beginner' },
  { id: 'v4', arabic: 'صَبَاح الخَير', english: 'Good morning', transliteration: 'ṣabāḥ al-khayr', category: 'greetings', difficulty: 'beginner' },
  { id: 'v5', arabic: 'مَساء الخَير', english: 'Good evening', transliteration: 'masāʾ al-khayr', category: 'greetings', difficulty: 'beginner' },
  { id: 'v6', arabic: 'مَع السَّلامة', english: 'Goodbye', transliteration: 'maʿa s-salāma', category: 'greetings', difficulty: 'beginner' },
  { id: 'v7', arabic: 'شُكراً', english: 'Thank you', transliteration: 'shukran', category: 'greetings', difficulty: 'beginner' },
  { id: 'v8', arabic: 'عَفواً', english: "You're welcome / Excuse me", transliteration: 'ʿafwan', category: 'greetings', difficulty: 'beginner' },
  { id: 'v9', arabic: 'نَعَم', english: 'Yes', transliteration: 'naʿam', category: 'greetings', difficulty: 'beginner' },
  { id: 'v10', arabic: 'لا', english: 'No', transliteration: 'lā', category: 'greetings', difficulty: 'beginner' },
  { id: 'v11', arabic: 'مِن فَضلِك', english: 'Please', transliteration: 'min faḍlik', category: 'greetings', difficulty: 'beginner' },
  { id: 'v12', arabic: 'آسِف', english: 'Sorry', transliteration: 'āsif', category: 'greetings', difficulty: 'beginner' },

  // Numbers
  { id: 'n1', arabic: 'صِفر', english: 'Zero', transliteration: 'ṣifr', category: 'numbers', difficulty: 'beginner' },
  { id: 'n2', arabic: 'وَاحِد', english: 'One', transliteration: 'wāḥid', category: 'numbers', difficulty: 'beginner' },
  { id: 'n3', arabic: 'اِثنَان', english: 'Two', transliteration: 'ithnan', category: 'numbers', difficulty: 'beginner' },
  { id: 'n4', arabic: 'ثَلاثة', english: 'Three', transliteration: 'thalātha', category: 'numbers', difficulty: 'beginner' },
  { id: 'n5', arabic: 'أَربَعة', english: 'Four', transliteration: 'arbaʿa', category: 'numbers', difficulty: 'beginner' },
  { id: 'n6', arabic: 'خَمسة', english: 'Five', transliteration: 'khamsa', category: 'numbers', difficulty: 'beginner' },
  { id: 'n7', arabic: 'سِتَّة', english: 'Six', transliteration: 'sitta', category: 'numbers', difficulty: 'beginner' },
  { id: 'n8', arabic: 'سَبعة', english: 'Seven', transliteration: 'sabʿa', category: 'numbers', difficulty: 'beginner' },
  { id: 'n9', arabic: 'ثَمانِية', english: 'Eight', transliteration: 'thamāniya', category: 'numbers', difficulty: 'beginner' },
  { id: 'n10', arabic: 'تِسعة', english: 'Nine', transliteration: 'tisʿa', category: 'numbers', difficulty: 'beginner' },
  { id: 'n11', arabic: 'عَشَرة', english: 'Ten', transliteration: 'ʿashara', category: 'numbers', difficulty: 'beginner' },

  // Colors
  { id: 'c1', arabic: 'أَحمَر', english: 'Red', transliteration: 'aḥmar', category: 'colors', difficulty: 'beginner' },
  { id: 'c2', arabic: 'أَزرَق', english: 'Blue', transliteration: 'azraq', category: 'colors', difficulty: 'beginner' },
  { id: 'c3', arabic: 'أَخضَر', english: 'Green', transliteration: 'akhḍar', category: 'colors', difficulty: 'beginner' },
  { id: 'c4', arabic: 'أَصفَر', english: 'Yellow', transliteration: 'aṣfar', category: 'colors', difficulty: 'beginner' },
  { id: 'c5', arabic: 'أَبيَض', english: 'White', transliteration: 'abyaḍ', category: 'colors', difficulty: 'beginner' },
  { id: 'c6', arabic: 'أَسوَد', english: 'Black', transliteration: 'aswad', category: 'colors', difficulty: 'beginner' },
  { id: 'c7', arabic: 'بُرتُقالِي', english: 'Orange', transliteration: 'burtuqālī', category: 'colors', difficulty: 'beginner' },
  { id: 'c8', arabic: 'بَنَفسَجِي', english: 'Purple', transliteration: 'banafsajī', category: 'colors', difficulty: 'intermediate' },

  // Family
  { id: 'f1', arabic: 'أُسرة', english: 'Family', transliteration: 'usra', category: 'family', difficulty: 'beginner' },
  { id: 'f2', arabic: 'أَب', english: 'Father', transliteration: 'ab', category: 'family', difficulty: 'beginner' },
  { id: 'f3', arabic: 'أُم', english: 'Mother', transliteration: 'umm', category: 'family', difficulty: 'beginner' },
  { id: 'f4', arabic: 'أَخ', english: 'Brother', transliteration: 'akh', category: 'family', difficulty: 'beginner' },
  { id: 'f5', arabic: 'أُخت', english: 'Sister', transliteration: 'ukht', category: 'family', difficulty: 'beginner' },
  { id: 'f6', arabic: 'وَلَد', english: 'Boy / Son', transliteration: 'walad', category: 'family', difficulty: 'beginner' },
  { id: 'f7', arabic: 'بِنت', english: 'Girl / Daughter', transliteration: 'bint', category: 'family', difficulty: 'beginner' },
  { id: 'f8', arabic: 'جَد', english: 'Grandfather', transliteration: 'jadd', category: 'family', difficulty: 'beginner' },
  { id: 'f9', arabic: 'جَدَّة', english: 'Grandmother', transliteration: 'jadda', category: 'family', difficulty: 'beginner' },

  // Food & Drink
  { id: 'fd1', arabic: 'طَعَام', english: 'Food', transliteration: 'ṭaʿām', category: 'food', difficulty: 'beginner' },
  { id: 'fd2', arabic: 'مَاء', english: 'Water', transliteration: 'māʾ', category: 'food', difficulty: 'beginner' },
  { id: 'fd3', arabic: 'خُبز', english: 'Bread', transliteration: 'khubz', category: 'food', difficulty: 'beginner' },
  { id: 'fd4', arabic: 'حَليب', english: 'Milk', transliteration: 'ḥalīb', category: 'food', difficulty: 'beginner' },
  { id: 'fd5', arabic: 'تُفَّاح', english: 'Apple', transliteration: 'tuffāḥ', category: 'food', difficulty: 'beginner' },
  { id: 'fd6', arabic: 'مَوز', english: 'Banana', transliteration: 'mawz', category: 'food', difficulty: 'beginner' },
  { id: 'fd7', arabic: 'شَاي', english: 'Tea', transliteration: 'shāy', category: 'food', difficulty: 'beginner' },
  { id: 'fd8', arabic: 'قَهوَة', english: 'Coffee', transliteration: 'qahwa', category: 'food', difficulty: 'beginner' },
  { id: 'fd9', arabic: 'أَرُز', english: 'Rice', transliteration: 'aruzz', category: 'food', difficulty: 'beginner' },
  { id: 'fd10', arabic: 'لَحم', english: 'Meat', transliteration: 'laḥm', category: 'food', difficulty: 'beginner' },

  // Places
  { id: 'p1', arabic: 'مَدرَسة', english: 'School', transliteration: 'madrasa', category: 'places', difficulty: 'beginner' },
  { id: 'p2', arabic: 'بَيت', english: 'House / Home', transliteration: 'bayt', category: 'places', difficulty: 'beginner' },
  { id: 'p3', arabic: 'مَسجِد', english: 'Mosque', transliteration: 'masjid', category: 'places', difficulty: 'beginner' },
  { id: 'p4', arabic: 'سُوق', english: 'Market / Bazaar', transliteration: 'sūq', category: 'places', difficulty: 'beginner' },
  { id: 'p5', arabic: 'مَكتَبة', english: 'Library / Bookshop', transliteration: 'maktaba', category: 'places', difficulty: 'beginner' },
  { id: 'p6', arabic: 'مُستَشفى', english: 'Hospital', transliteration: 'mustashfā', category: 'places', difficulty: 'intermediate' },
  { id: 'p7', arabic: 'مَطعَم', english: 'Restaurant', transliteration: 'maṭʿam', category: 'places', difficulty: 'beginner' },
  { id: 'p8', arabic: 'مَطَار', english: 'Airport', transliteration: 'maṭār', category: 'places', difficulty: 'beginner' },

  // Common Objects
  { id: 'o1', arabic: 'كِتَاب', english: 'Book', transliteration: 'kitāb', category: 'objects', difficulty: 'beginner' },
  { id: 'o2', arabic: 'قَلَم', english: 'Pen', transliteration: 'qalam', category: 'objects', difficulty: 'beginner' },
  { id: 'o3', arabic: 'بَاب', english: 'Door', transliteration: 'bāb', category: 'objects', difficulty: 'beginner' },
  { id: 'o4', arabic: 'نَافِذَة', english: 'Window', transliteration: 'nāfidha', category: 'objects', difficulty: 'beginner' },
  { id: 'o5', arabic: 'كُرسِي', english: 'Chair', transliteration: 'kursī', category: 'objects', difficulty: 'beginner' },
  { id: 'o6', arabic: 'طَاوِلة', english: 'Table', transliteration: 'ṭāwila', category: 'objects', difficulty: 'beginner' },
  { id: 'o7', arabic: 'هَاتِف', english: 'Phone', transliteration: 'hātif', category: 'objects', difficulty: 'beginner' },
  { id: 'o8', arabic: 'سَيَّارة', english: 'Car', transliteration: 'sayyāra', category: 'objects', difficulty: 'beginner' },

  // Nature
  { id: 'nat1', arabic: 'شَمس', english: 'Sun', transliteration: 'shams', category: 'nature', difficulty: 'beginner' },
  { id: 'nat2', arabic: 'قَمَر', english: 'Moon', transliteration: 'qamar', category: 'nature', difficulty: 'beginner' },
  { id: 'nat3', arabic: 'نَجمة', english: 'Star', transliteration: 'najma', category: 'nature', difficulty: 'beginner' },
  { id: 'nat4', arabic: 'بَحر', english: 'Sea', transliteration: 'baḥr', category: 'nature', difficulty: 'beginner' },
  { id: 'nat5', arabic: 'جَبَل', english: 'Mountain', transliteration: 'jabal', category: 'nature', difficulty: 'beginner' },
  { id: 'nat6', arabic: 'نَهر', english: 'River', transliteration: 'nahr', category: 'nature', difficulty: 'beginner' },
  { id: 'nat7', arabic: 'شَجَرة', english: 'Tree', transliteration: 'shajara', category: 'nature', difficulty: 'beginner' },
  { id: 'nat8', arabic: 'زَهرة', english: 'Flower', transliteration: 'zahra', category: 'nature', difficulty: 'beginner' },

  // Basic verbs
  { id: 'vb1', arabic: 'أَكَلَ', english: 'To eat', transliteration: 'akala', category: 'verbs', difficulty: 'beginner' },
  { id: 'vb2', arabic: 'شَرِبَ', english: 'To drink', transliteration: 'shariba', category: 'verbs', difficulty: 'beginner' },
  { id: 'vb3', arabic: 'ذَهَبَ', english: 'To go', transliteration: 'dhahaba', category: 'verbs', difficulty: 'beginner' },
  { id: 'vb4', arabic: 'جَاءَ', english: 'To come', transliteration: 'jāʾa', category: 'verbs', difficulty: 'beginner' },
  { id: 'vb5', arabic: 'قَرَأَ', english: 'To read', transliteration: 'qaraʾa', category: 'verbs', difficulty: 'beginner' },
  { id: 'vb6', arabic: 'كَتَبَ', english: 'To write', transliteration: 'kataba', category: 'verbs', difficulty: 'beginner' },
  { id: 'vb7', arabic: 'تَكَلَّمَ', english: 'To speak', transliteration: 'takallama', category: 'verbs', difficulty: 'intermediate' },
  { id: 'vb8', arabic: 'فَهِمَ', english: 'To understand', transliteration: 'fahima', category: 'verbs', difficulty: 'beginner' },
  { id: 'vb9', arabic: 'أَحَبَّ', english: 'To love / To like', transliteration: 'aḥabba', category: 'verbs', difficulty: 'beginner' },
  { id: 'vb10', arabic: 'عَرَفَ', english: 'To know', transliteration: 'ʿarafa', category: 'verbs', difficulty: 'beginner' },

  // Useful phrases
  { id: 'ph1', arabic: 'لا أَفهَم', english: "I don't understand", transliteration: 'lā afham', category: 'phrases', difficulty: 'beginner' },
  { id: 'ph2', arabic: 'مَا اسمُك؟', english: "What's your name?", transliteration: 'mā ismuk?', category: 'phrases', difficulty: 'beginner' },
  { id: 'ph3', arabic: 'اِسمِي...', english: 'My name is...', transliteration: 'ismī...', category: 'phrases', difficulty: 'beginner' },
  { id: 'ph4', arabic: 'كَيفَ حَالُك؟', english: 'How are you?', transliteration: 'kayfa ḥāluk?', category: 'phrases', difficulty: 'beginner' },
  { id: 'ph5', arabic: 'بِخَير، شُكراً', english: 'Fine, thank you', transliteration: 'bikhayr, shukran', category: 'phrases', difficulty: 'beginner' },
  { id: 'ph6', arabic: 'مِن أَين أَنت؟', english: 'Where are you from?', transliteration: 'min ayna anta?', category: 'phrases', difficulty: 'intermediate' },
  { id: 'ph7', arabic: 'لا أَتكَلَّم العَرَبِيَّة جَيِّداً', english: "I don't speak Arabic well", transliteration: 'lā atakallam al-ʿarabiyya jayyidan', category: 'phrases', difficulty: 'intermediate' },
];

export const VOCAB_CATEGORIES = [
  { id: 'greetings', label: 'Greetings', icon: 'message-circle' },
  { id: 'numbers', label: 'Numbers', icon: 'hash' },
  { id: 'colors', label: 'Colors', icon: 'droplet' },
  { id: 'family', label: 'Family', icon: 'users' },
  { id: 'food', label: 'Food & Drink', icon: 'coffee' },
  { id: 'places', label: 'Places', icon: 'map-pin' },
  { id: 'objects', label: 'Objects', icon: 'box' },
  { id: 'nature', label: 'Nature', icon: 'sun' },
  { id: 'verbs', label: 'Verbs', icon: 'zap' },
  { id: 'phrases', label: 'Phrases', icon: 'message-square' },
];

export const getWordsByCategory = (category: string) =>
  VOCABULARY.filter((w) => w.category === category);
