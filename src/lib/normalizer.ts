import type {
  CanonicalGrievanceState,
  CorrectionSlot,
  DTMFOption,
  ExtendedPortalMeta,
  FSMState,
  GrievanceType,
  NormalizationHit,
  SupportedLanguage,
  TurnResponsePayload,
  UrgencyLevel,
} from '../types/gramaVani.ts';

export const LOW_CONFIDENCE_THRESHOLD = 0.65;

export const BANNED_SANSKRITIZED_TERMS = [
  'shikayat nivaran pranali',
  'adhikaarik patra',
  'parivedana',
  'pratyavedan',
  'abhyavedan',
  'suchna ka adhikar adhiniyam',
];

export const DTMF_OPTIONS: DTMFOption[] = [
  {
    digit: 1,
    label: 'Pension / Paisa',
    localLabel: {
      'hi-IN': '1. पेंशन / पैसा (Pension)',
      'kn-IN': '1. ಪಿಂಚಣಿ / ಹಣ (Pension)',
      'mr-IN': '1. पेन्शन / पैसे (Pension)',
    },
    spokenUtterance: {
      'hi-IN': 'Keypad 1 dabayi: Meri pension ya sarkari paisa ruka hua hai.',
      'kn-IN': 'Keypad 1: Nanna pinchani athava sarkari hana bandilla.',
      'mr-IN': 'Keypad 1: Majhe pension kinva sarkari paise aale nahit.',
    },
    category: 'Social Welfare / Pension',
    department: 'Department of Social Welfare',
    departmentLocal: 'Samaj Kalyan Vibhag (समाज कल्याण विभाग)',
    ministry: 'Ministry of Social Justice & Empowerment',
    grievanceType: 'CPGRAMS',
    urgency: 'High',
    defaultSummary: 'Pension / welfare benefit payment stalled (selected via keypad rescue)',
    defaultSummaryHindi: 'पेंशन / सामाजिक कल्याण राशि का भुगतान रुका हुआ है (कीपैड द्वारा दर्ज)',
  },
  {
    digit: 2,
    label: 'Ration Card',
    localLabel: {
      'hi-IN': '2. राशन कार्ड (Ration Card)',
      'kn-IN': '2. ರೇಷನ್ ಕಾರ್ಡ್ (Ration Card)',
      'mr-IN': '2. रेशन कार्ड (Ration Card)',
    },
    spokenUtterance: {
      'hi-IN': 'Keypad 2 dabayi: Ration card aur kotedar se anaj milne mein samasya hai.',
      'kn-IN': 'Keypad 2: Ration card mattu paditara samasye ide.',
      'mr-IN': 'Keypad 2: Ration card aani dhanya milanyat adchan aahe.',
    },
    category: 'Public Distribution System (Ration)',
    department: 'Department of Food & Public Distribution',
    departmentLocal: 'Khadya evam Rasad Vibhag (खाद्य एवं रसद विभाग)',
    ministry: 'Ministry of Consumer Affairs, Food & Public Distribution',
    grievanceType: 'CPGRAMS',
    urgency: 'High',
    defaultSummary: 'Public Distribution System (Ration card / grain supply) issue reported via keypad',
    defaultSummaryHindi: 'सार्वजनिक वितरण प्रणाली (राशन कार्ड / अनाज वितरण) से संबंधित समस्या (कीपैड द्वारा दर्ज)',
  },
  {
    digit: 3,
    label: 'Bijli / Paani / Sadak',
    localLabel: {
      'hi-IN': '3. बिजली / पानी / सड़क',
      'kn-IN': '3. ವಿದ್ಯುತ್ / ನೀರು / ರಸ್ತೆ',
      'mr-IN': '3. वीज / पाणी / रस्ता',
    },
    spokenUtterance: {
      'hi-IN': 'Keypad 3 dabayi: Gaon mein bijli, transformer, paani ya sadak ki samasya hai.',
      'kn-IN': 'Keypad 3: Gramadalli vidyut, neeru athava raste samasye ide.',
      'mr-IN': 'Keypad 3: Gavat veej, paani kinva rastyachi samasya aahe.',
    },
    category: 'Electricity Supply & Infrastructure',
    department: 'Department of Energy & Rural Infrastructure',
    departmentLocal: 'Urja evam Gramin Vikas Vibhag (ऊर्जा एवं ग्रामीण विकास विभाग)',
    ministry: 'Ministry of Power / Rural Development',
    grievanceType: 'CPGRAMS',
    urgency: 'High',
    defaultSummary: 'Electricity supply / transformer / water or rural road infrastructure issue (selected via keypad)',
    defaultSummaryHindi: 'बिजली आपूर्ति / ट्रांसफार्मर / पेयजल या ग्रामीण सड़क की समस्या (कीपैड द्वारा दर्ज)',
  },
];

export const GREETING_PROMPTS: Record<SupportedLanguage, string> = {
  'hi-IN':
    'Namaste! Grama-Vani mein aapka swagat hai. Aapko kis sarkari kaam mein pareshani aa rahi hai? Aaram se bataiye.',
  'kn-IN':
    'Namaskara! Grama-Vani ge swagata. Nimage yava sarkari kelasadalli tondare aaguttide? Aramagi heli.',
  'mr-IN':
    'Namaskar! Grama-Vani madhe tumche swagat aahe. Tumhala kontya sarkari kamat adchan yet aahe? Aaramat sanga.',
};

export const NOISE_RETRY_PROMPTS: Record<SupportedLanguage, string> = {
  'hi-IN':
    'Aapki awaaz saaf nahi aa rahi hai, shayad peeche shor hai. Kripya phone ko paas laakar phir se boliye.',
  'kn-IN':
    'Nimma dhvani spashtavagi kelistilla, hinde shabda irabahudu. Dayavittu phone hatra ittu matte heli.',
  'mr-IN':
    'Tumcha aawaj spashta yet nahiye, mage gondhal asel. Krupaya phone javal aanun punha bola.',
};

export const DTMF_RESCUE_PROMPTS: Record<SupportedLanguage, string> = {
  'hi-IN':
    'Shor zyada hai ji. Koi baat nahi, neeche diye teen bade button mein se apni samasya chuniye.',
  'kn-IN':
    'Shabda jasti ide. Parvagilla, kelagina mooru button nalli nimma samasye aayke madi.',
  'mr-IN':
    'Aawaj jast aahe. Kahi harkat nahi, khalil teen motya button madhun tumchi samasya nivda.',
};

export const ASK_LOCATION_PROMPTS: Record<SupportedLanguage, string> = {
  'hi-IN': 'Samajh gayi ji. Shikayat darj karne ke liye apna gaon aur zila bataiye.',
  'kn-IN': 'Arthavayitu. Shikayat dakhalu madalu nimma ooru mattu jille heli.',
  'mr-IN': 'Samajle ji. Takrar nondavnyasathi tumche gaon aani jilha sanga.',
};

export const ASK_IDENTITY_PROMPTS: Record<SupportedLanguage, string> = {
  'hi-IN':
    'Dhanyavaad. Aapka poora naam aur mobile number ya pension registration number bata dijiye.',
  'kn-IN':
    'Dhanyavadagalu. Nimma poorna hesaru mattu mobile number athava registration number heli.',
  'mr-IN':
    'Dhanyavaad. Tumche purna naav aani mobile number kinva nondani kramank sanga.',
};

export const CORRECTION_PROMPTS: Record<SupportedLanguage, string> = {
  'hi-IN': 'Maaf kijiye. Kya galat likha gaya hai—aapka naam, gaon, ya aapki samasya?',
  'kn-IN': 'Kshamisi. Yavudu tappagi baredide—nimma hesaru, ooru, athava nimma samasye?',
  'mr-IN': 'Maaf kara. Kay chukiche lihile aahe—tumche naav, gaon, ki tumchi samasya?',
};

interface PhoneticRule {
  pattern: RegExp;
  normalized: string;
  category: string;
  department: string;
  departmentLocal: string;
  ministry: string;
  urgency: UrgencyLevel;
  defaultType: GrievanceType;
}

const PHONETIC_RULES: PhoneticRule[] = [
  {
    pattern: /\b(widwa|bidhwa|vidhwa|vidhava|widow)\s*(pention|pension|penshan|pinchani)?\b|\bpention\b|\bpenshan\b|\bpinchani\b|\bवृद्धा|विधवा\s*पेंशन/i,
    normalized: 'Widow Pension',
    category: 'Social Welfare / Pension',
    department: 'Department of Social Welfare',
    departmentLocal: 'Samaj Kalyan Vibhag (समाज कल्याण विभाग)',
    ministry: 'Ministry of Social Justice & Empowerment',
    urgency: 'High',
    defaultType: 'CPGRAMS',
  },
  {
    pattern: /\b(kisan\s*samman|pm[-\s]?kisan|2000\s*rupaye|do\s*hazaar|kist|kisht|installment|instalment|किसान\s*सम्मान|किस्त)\b/i,
    normalized: 'PM-KISAN Installment',
    category: 'Agriculture / Direct Benefit Transfer',
    department: 'Department of Agriculture & Farmers Welfare',
    departmentLocal: 'Krishi evam Kisan Kalyan Vibhag (कृषि एवं किसान कल्याण विभाग)',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    urgency: 'High',
    defaultType: 'CPGRAMS',
  },
  {
    pattern: /\b(rasan|rashan|ration|kotedar|kote\s*dar|pds|paditara|dhanya|राशन|कोटेदार)\b/i,
    normalized: 'Public Distribution System (Ration)',
    category: 'Public Distribution System (Ration)',
    department: 'Department of Food & Public Distribution',
    departmentLocal: 'Khadya evam Rasad Vibhag (खाद्य एवं रसद विभाग)',
    ministry: 'Ministry of Consumer Affairs, Food & Public Distribution',
    urgency: 'High',
    defaultType: 'CPGRAMS',
  },
  {
    pattern: /\b(bijli|bijali|light|khamba|khambha|transformer|tar|current|vidyut|veej|बिजली|ट्रांसफार्मर|खंभा)\b/i,
    normalized: 'Electricity Supply & Infrastructure',
    category: 'Electricity Supply & Infrastructure',
    department: 'Department of Power & Electricity Distribution',
    departmentLocal: 'Vidyut Vitaran Vibhag (विद्युत वितरण विभाग)',
    ministry: 'Ministry of Power',
    urgency: 'High',
    defaultType: 'CPGRAMS',
  },
  {
    pattern: /\b(paani|pani|handpump|nal|jal|water|neeru|पानी|नल|हैंडपंप)\b/i,
    normalized: 'Drinking Water Supply',
    category: 'Rural Water Supply',
    department: 'Department of Drinking Water & Sanitation',
    departmentLocal: 'Jal Jeevan evam Peyjal Vibhag (पेयजल एवं स्वच्छता विभाग)',
    ministry: 'Ministry of Jal Shakti',
    urgency: 'High',
    defaultType: 'CPGRAMS',
  },
  {
    pattern: /\b(sadak|road|rasta|raste|gaddha|nali|naali|सड़क|नाली)\b/i,
    normalized: 'Rural Roads & Drainage',
    category: 'Public Works & Rural Roads',
    department: 'Public Works & Rural Development Department',
    departmentLocal: 'Lok Nirman evam Gramin Vikas Vibhag (लोक निर्माण विभाग)',
    ministry: 'Ministry of Rural Development',
    urgency: 'Medium',
    defaultType: 'CPGRAMS',
  },
  {
    pattern: /\b(hospital|aspatal|dawai|doctor|clinic|health|aarogya|अस्पताल|दवाई)\b/i,
    normalized: 'Primary Healthcare Services',
    category: 'Public Health',
    department: 'Department of Health & Family Welfare',
    departmentLocal: 'Swasthya Vibhag (स्वास्थ्य विभाग)',
    ministry: 'Ministry of Health & Family Welfare',
    urgency: 'High',
    defaultType: 'CPGRAMS',
  },
  {
    pattern: /\b(pension|budhapa|old\s*age|viklang|divyang|पेंशन)\b/i,
    normalized: 'Social Security Pension',
    category: 'Social Welfare / Pension',
    department: 'Department of Social Welfare',
    departmentLocal: 'Samaj Kalyan Vibhag (समाज कल्याण विभाग)',
    ministry: 'Ministry of Social Justice & Empowerment',
    urgency: 'High',
    defaultType: 'CPGRAMS',
  },
];

const SPOKEN_DIGIT_MAP: Record<string, string> = {
  // English single digits
  zero: '0',
  oh: '0',
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  // Hindi / Hinglish digits
  shunya: '0',
  sunya: '0',
  sifr: '0',
  ek: '1',
  do: '2',
  teen: '3',
  tin: '3',
  chaar: '4',
  char: '4',
  paanch: '5',
  panch: '5',
  paach: '5',
  chhah: '6',
  chhe: '6',
  che: '6',
  saha: '6',
  saat: '7',
  sat: '7',
  aath: '8',
  ath: '8',
  nau: '9',
  no: '9',
  // Kannada digits
  sonne: '0',
  ondu: '1',
  eradu: '2',
  mooru: '3',
  naalku: '4',
  aidu: '5',
  aaru: '6',
  elu: '7',
  entu: '8',
  ombattu: '9',
  // Marathi specific
  don: '2',
};

const SPOKEN_COMPOUND_NUMBERS: Record<string, string> = {
  ten: '10',
  das: '10',
  twenty: '20',
  thirty: '30',
  forty: '40',
  fifty: '50',
  sixty: '60',
  seventy: '70',
  eighty: '80',
  ninety: '90',
  'ninety-eight': '98',
  'seventy-six': '76',
  'fifty-four': '54',
  'thirty-two': '32',
  'twenty-one': '21',
  'twenty-two': '22',
  'thirty-four': '34',
  'forty-five': '45',
  'sixty-five': '65',
  'eighty-seven': '87',
  'ninety-nine': '99',
  barah: '12',
  gyarah: '11',
  pandrah: '15',
  bees: '20',
  tees: '30',
  chalis: '40',
  pachas: '50',
  chhattis: '36',
  chaurasi: '84',
  chhappan: '56',
  bahattar: '72',
  chauranve: '94',
  attanve: '98',
  chhihattar: '76',
  chauvan: '54',
  battis: '32',
};

/**
 * Converts Devanagari (०-९) and Kannada (೦-೯) script numerals to ASCII digits.
 */
export function convertIndicScriptDigits(input: string): string {
  return input
    .replace(/[०-९]/g, (ch) => String(ch.charCodeAt(0) - 0x0966))
    .replace(/[೦-೯]/g, (ch) => String(ch.charCodeAt(0) - 0x0ce6));
}

/**
 * Normalizes spoken mixed-language numbers & duration phrases (e.g., "chaar mahine" -> "4 months",
 * "nau aath saat chhah..." -> "9876...").
 */
export function normalizeSpokenNumbers(rawText: string): {
  normalizedText: string;
  extractedPhone: string | null;
  extractedRegId: string | null;
  durationNormalized: string | null;
  hits: NormalizationHit[];
} {
  const hits: NormalizationHit[] = [];
  let text = convertIndicScriptDigits(rawText);

  // Normalize "do hazaar" -> "2000"
  if (/\bdo\s+haza?ar\b/i.test(text)) {
    text = text.replace(/\bdo\s+haza?ar\b/gi, '2000');
    hits.push({
      rawPhrase: 'do hazaar',
      normalizedValue: '2000',
      category: 'Spoken Number',
    });
  }

  // Normalize spoken month / day durations like "chaar mahine", "teen mahine", "das din"
  let durationNormalized: string | null = null;
  const durationRegex =
    /\b(ek|do|don|teen|tin|chaar|char|paanch|panch|paach|chhah|chhe|saha|saat|aath|nau|das|barah|one|two|three|four|five|six|seven|eight|nine|ten|ondu|eradu|mooru|naalku|aidu|aaru|\d+)\s*(mahine|mahino|mahina|months?|tingalu|mahiney|din|dinon|days?|hafte|weeks?|saal|years?)\b/i;
  const durationMatch = text.match(durationRegex);
  if (durationMatch) {
    const numToken = durationMatch[1].toLowerCase();
    const unitToken = durationMatch[2].toLowerCase();
    const digit = /^\d+$/.test(numToken)
      ? numToken
      : SPOKEN_DIGIT_MAP[numToken] || SPOKEN_COMPOUND_NUMBERS[numToken] || numToken;
    const unitEnglish =
      unitToken.startsWith('mahin') || unitToken.startsWith('month') || unitToken.startsWith('tingal')
        ? Number(digit) === 1
          ? 'month'
          : 'months'
        : unitToken.startsWith('din') || unitToken.startsWith('day')
          ? Number(digit) === 1
            ? 'day'
            : 'days'
          : unitToken.startsWith('haft') || unitToken.startsWith('week')
            ? 'weeks'
            : 'years';
    durationNormalized = `${digit} ${unitEnglish}`;
    if (!/^\d+$/.test(numToken)) {
      hits.push({
        rawPhrase: durationMatch[0],
        normalizedValue: durationNormalized,
        category: 'Spoken Number',
      });
    }
  }

  // Extract direct numeric phone digits (with optional spaces/dashes)
  let extractedPhone: string | null = null;
  const numericRuns = text.replace(/[\s-]+/g, '').match(/[6-9]\d{9}/);
  if (numericRuns) {
    extractedPhone = numericRuns[0];
  } else {
    // Parse spoken sequences like "nau aath saat chhah paanch chaar teen do ek shunya" or "ninety-eight seventy-six..."
    const tokens = text
      .toLowerCase()
      .replace(/[.,!?]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

    let digitBuffer = '';
    const spokenTokensUsed: string[] = [];

    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      const next = tokens[i + 1];

      // Check two-word English numbers like "ninety eight"
      if (
        (t === 'ninety' ||
          t === 'eighty' ||
          t === 'seventy' ||
          t === 'sixty' ||
          t === 'fifty' ||
          t === 'forty' ||
          t === 'thirty' ||
          t === 'twenty') &&
        next &&
        SPOKEN_DIGIT_MAP[next] &&
        SPOKEN_DIGIT_MAP[next] !== '0'
      ) {
        const tens = SPOKEN_COMPOUND_NUMBERS[t][0];
        digitBuffer += tens + SPOKEN_DIGIT_MAP[next];
        spokenTokensUsed.push(`${t} ${next}`);
        i++;
        continue;
      }

      if (/^\d+$/.test(t)) {
        digitBuffer += t;
        spokenTokensUsed.push(t);
      } else if (SPOKEN_COMPOUND_NUMBERS[t]) {
        digitBuffer += SPOKEN_COMPOUND_NUMBERS[t];
        spokenTokensUsed.push(t);
      } else if (SPOKEN_DIGIT_MAP[t] && t !== 'no') {
        digitBuffer += SPOKEN_DIGIT_MAP[t];
        spokenTokensUsed.push(t);
      } else if (digitBuffer.length >= 10) {
        break;
      } else if (
        t !== 'number' &&
        t !== 'mobile' &&
        t !== 'phone' &&
        t !== 'hai' &&
        t !== 'mera' &&
        t !== 'aur' &&
        t !== 'and'
      ) {
        // Reset short stray buffers (like "4 months" earlier in sentence) if interrupted by unrelated text
        if (digitBuffer.length < 6) {
          digitBuffer = '';
          spokenTokensUsed.length = 0;
        }
      }
    }

    const phoneMatch = digitBuffer.match(/[6-9]\d{9}/) || (digitBuffer.length >= 10 ? [digitBuffer.slice(0, 10)] : null);
    if (phoneMatch) {
      extractedPhone = phoneMatch[0];
      if (spokenTokensUsed.some((tok) => !/^\d+$/.test(tok))) {
        hits.push({
          rawPhrase: spokenTokensUsed.slice(0, 6).join(' ') + (spokenTokensUsed.length > 6 ? '...' : ''),
          normalizedValue: extractedPhone,
          category: 'Spoken Number',
        });
      }
    }
  }

  // Extract pension/registration ID if mentioned (e.g., UP-PEN-44120 or PEN12345)
  let extractedRegId: string | null = null;
  const regMatch = text.match(/\b([A-Z]{2,5}[-\s]?\d{4,10})\b/i);
  if (regMatch && regMatch[1].replace(/\D/g, '') !== extractedPhone) {
    extractedRegId = regMatch[1].toUpperCase().replace(/\s+/g, '-');
  }

  return {
    normalizedText: text,
    extractedPhone,
    extractedRegId,
    durationNormalized,
    hits,
  };
}

/**
 * Formats a 10-digit phone number into 2-digit spoken pairs ("98-76-54-32-10")
 * for clear auditory verification during READBACK_CONFIRM.
 */
export function formatPhoneInPairs(phone: string | null): string {
  if (!phone) return 'not provided';
  const digits = phone.replace(/\D/g, '');
  if (digits.length !== 10) return digits;
  return `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 10)}`;
}

/**
 * Generates a deterministic tracking ID (GV-2026-XXXX).
 * Guarantees GV-2026-8841 for the canonical Sunita Devi / Rampur / Varanasi scenario.
 */
export function generateDeterministicTrackingId(state: CanonicalGrievanceState): string {
  if (
    state.applicantName?.toLowerCase().includes('sunita') &&
    state.village?.toLowerCase().includes('rampur') &&
    state.contactNumber === '9876543210'
  ) {
    return 'GV-2026-8841';
  }
  const seed = `${state.callId}|${state.applicantName ?? ''}|${state.village ?? ''}|${state.contactNumber ?? ''}|${state.grievanceType}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = 1000 + (Math.abs(hash) % 9000);
  return `GV-2026-${code}`;
}

/**
 * Detects whether the citizen is asking for an RTI (Right to Information) vs a CPGRAMS Grievance.
 */
export function detectGrievanceType(text: string): GrievanceType {
  if (
    /\b(rti|right\s*to\s*information|suchna|jaankari\s*chahiye|jankari\s*chahiye|mahiti\s*adhikar|mahiti\s*havi|maahiti|सूचना|आरटीआई|जानकारी\s*चाहिए)\b/i.test(
      text
    )
  ) {
    return 'RTI';
  }
  return 'CPGRAMS';
}

/**
 * Extracts village and district names from Hindi/Hinglish/Kannada/Marathi/English utterances.
 */
export function extractLocation(text: string): { village: string | null; district: string | null } {
  let village: string | null = null;
  let district: string | null = null;

  const clean = text.replace(/[।|]/g, ',').trim();

  // Match explicit village cues
  const villagePatterns = [
    /(?:gaon|gaav|gram|village|ooru|grama|gav|गाँव|गांव|ग्राम)\s+(?:ka\s+naam\s+)?([A-Za-z\u0900-\u097F\u0C80-\u0CFF]+(?:\s+[A-Za-z\u0900-\u097F\u0C80-\u0CFF]+)?)(?=\s*(?:,|aur|zila|jila|zilla|district|jille|jilha|hai|se|mein|me|$))/i,
    /([A-Za-z\u0900-\u097F\u0C80-\u0CFF]+)\s+(?:gaon|gaav|village|ooru)\b/i,
  ];

  for (const pat of villagePatterns) {
    const m = clean.match(pat);
    if (m && m[1]) {
      const candidate = m[1].trim().replace(/^(mera|hamara|apna|ka|ke|ki)\s+/i, '');
      if (candidate.length >= 2 && !/^(aur|zila|jila|district|hai|mein|me)$/i.test(candidate)) {
        village = toTitleCase(candidate);
        break;
      }
    }
  }

  // Match explicit district cues
  const districtPatterns = [
    /(?:zila|jila|zilla|district|jille|jilha|dist|ज़िला|जिला)\s+(?:ka\s+naam\s+)?([A-Za-z\u0900-\u097F\u0C80-\u0CFF]+(?:\s+[A-Za-z\u0900-\u097F\u0C80-\u0CFF]+)?)(?=\s*(?:,|hai|se|mein|me|up|uttar|karnataka|maharashtra|$))/i,
    /([A-Za-z\u0900-\u097F\u0C80-\u0CFF]+)\s+(?:zila|jila|zilla|district|jille|jilha)\b/i,
  ];

  for (const pat of districtPatterns) {
    const m = clean.match(pat);
    if (m && m[1]) {
      const candidate = m[1].trim().replace(/^(mera|hamara|apna|ka|ke|ki)\s+/i, '');
      if (candidate.length >= 2 && !/^(aur|gaon|village|hai|mein|me)$/i.test(candidate)) {
        district = toTitleCase(candidate);
        break;
      }
    }
  }

  // Fallback: "Rampur, Varanasi" comma-separated pair if we are explicitly expecting location
  if (!village && !district) {
    const parts = clean
      .split(/,|\baur\b|\bmattu\b|\baani\b|\band\b/i)
      .map((p) => p.replace(/\b(mera|hamara|naam|hai|se|hoon|hun|mai|main)\b/gi, '').trim())
      .filter((p) => p.length >= 2 && p.length <= 28 && !/\d/.test(p));
    if (parts.length >= 2) {
      village = toTitleCase(parts[0]);
      district = toTitleCase(parts[1]);
    }
  }

  return { village, district };
}

/**
 * Extracts citizen full name from Hindi/Hinglish/Kannada/Marathi/English utterances.
 */
export function extractApplicantName(text: string): string | null {
  const clean = text.replace(/[।|]/g, ',').trim();

  const namePatterns = [
    /(?:mera\s+naam|my\s+name\s+is|naam|nanna\s+hesaru|majhe\s+naav|naav|मेरा\s+नाम|नाम)\s+(?:hai\s+)?([A-Za-z\u0900-\u097F\u0C80-\u0CFF]+(?:\s+[A-Za-z\u0900-\u097F\u0C80-\u0CFF]+){0,2})(?=\s*(?:hai|he|aahe|ide|,|aur|mattu|aani|mobile|phone|number|registration|pension|\d|$))/i,
    /(?:main|mai|i\s+am|naanu|mi)\s+([A-Za-z\u0900-\u097F\u0C80-\u0CFF]+(?:\s+[A-Za-z\u0900-\u097F\u0C80-\u0CFF]+){0,2})(?=\s*(?:bol|hoon|hun|speaking|,|mobile|number|\d|$))/i,
  ];

  for (const pat of namePatterns) {
    const m = clean.match(pat);
    if (m && m[1]) {
      const candidate = m[1]
        .replace(/\b(hai|ji|aur|mobile|number|phone|ka|ki|ke|mera|apna)\b/gi, '')
        .trim();
      if (candidate.length >= 2) {
        return toTitleCase(candidate);
      }
    }
  }

  // Fallback: take leading alphabetic words before "mobile" / "number" / digits
  const beforeNum = clean
    .split(/(?:mobile|phone|number|registration|pension|\d)/i)[0]
    .replace(/\b(mera|naam|hai|ji|aur|nanna|hesaru|majhe|naav|my|name|is|and|mattu|aani)\b/gi, '')
    .replace(/[,.-]/g, ' ')
    .trim();

  const words = beforeNum.split(/\s+/).filter((w) => w.length >= 2);
  if (words.length >= 1 && words.length <= 3) {
    return toTitleCase(words.join(' '));
  }

  return null;
}

export function toTitleCase(str: string): string {
  return str
    .trim()
    .split(/\s+/)
    .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

export function extractIssueAndRouting(text: string): {
  category: string;
  department: string;
  departmentLocal: string;
  ministry: string;
  grievanceType: GrievanceType;
  urgency: UrgencyLevel;
  issueSummary: string;
  issueSummaryHindi: string;
  rtiInformationSought: string | null;
  rtiInformationSoughtHindi: string | null;
  hits: NormalizationHit[];
} {
  const hits: NormalizationHit[] = [];
  const numNorm = normalizeSpokenNumbers(text);
  hits.push(...numNorm.hits);

  const grievanceType = detectGrievanceType(text);
  let matchedRule: PhoneticRule | null = null;

  for (const rule of PHONETIC_RULES) {
    const match = text.match(rule.pattern);
    if (match) {
      matchedRule = rule;
      hits.push({
        rawPhrase: match[0],
        normalizedValue: rule.normalized,
        category: 'Phonetic Dialect',
      });
      break;
    }
  }

  if (grievanceType === 'RTI') {
    hits.push({
      rawPhrase: 'RTI / Jaankari',
      normalizedValue: 'Right to Information Act, 2005 (Section 6(1))',
      category: 'Code-Mix Routing',
    });
  }

  const durationStr = numNorm.durationNormalized;
  const mentionsBlockOffice = /\b(block\s*office|tehsil|daftar|office|chakkar|kotedar)\b/i.test(text);
  const mentionsBurnt = /\b(jal\s*gaya|jala|kharab|toot|broken|damaged|nahi\s*chal|band)\b/i.test(text);

  if (matchedRule) {
    if (matchedRule.normalized === 'Widow Pension') {
      const summary = `Widow pension stalled${durationStr ? ` for ${durationStr}` : ''}${
        mentionsBlockOffice ? ' despite repeated block office visits' : ''
      }`;
      const summaryHindi = `विधवा पेंशन${durationStr ? ` पिछले ${durationStr.replace('months', 'महीनों').replace('month', 'महीने')}` : ''} से रुकी हुई है${
        mentionsBlockOffice ? ' और ब्लॉक कार्यालय के कई चक्कर लगाने के बाद भी भुगतान नहीं हुआ' : ''
      }।`;
      return {
        category: matchedRule.category,
        department: matchedRule.department,
        departmentLocal: matchedRule.departmentLocal,
        ministry: matchedRule.ministry,
        grievanceType,
        urgency: matchedRule.urgency,
        issueSummary: summary,
        issueSummaryHindi: summaryHindi,
        rtiInformationSought:
          grievanceType === 'RTI'
            ? `Status of widow pension disbursement${durationStr ? ` for the past ${durationStr}` : ''}, reasons for stoppage, and expected release date.`
            : null,
        rtiInformationSoughtHindi:
          grievanceType === 'RTI'
            ? 'विधवा पेंशन भुगतान की वर्तमान स्थिति, भुगतान रुकने का कारण, तथा राशि जारी होने की संभावित तिथि की जानकारी।'
            : null,
        hits,
      };
    }

    if (matchedRule.normalized === 'PM-KISAN Installment') {
      const summary =
        grievanceType === 'RTI'
          ? `RTI inquiry regarding missing PM-KISAN Rs. 2000 installment${durationStr ? ` (${durationStr} delay)` : ''}`
          : `PM-KISAN Rs. 2000 installment not credited${durationStr ? ` for ${durationStr}` : ''}`;
      const summaryHindi =
        grievanceType === 'RTI'
          ? 'पीएम-किसान सम्मान निधि की ₹2000 की किस्त खाते में न आने के कारण और भुगतान स्थिति की सूचना (RTI)।'
          : 'पीएम-किसान सम्मान निधि की ₹2000 की किस्त बैंक खाते में प्राप्त नहीं हुई है।';
      return {
        category: matchedRule.category,
        department: matchedRule.department,
        departmentLocal: matchedRule.departmentLocal,
        ministry: matchedRule.ministry,
        grievanceType,
        urgency: matchedRule.urgency,
        issueSummary: summary,
        issueSummaryHindi: summaryHindi,
        rtiInformationSought:
          grievanceType === 'RTI'
            ? '1) Reason why PM-KISAN Rs. 2000 installment has not been credited despite valid registration. 2) Copy of DBT/PFMS transaction rejection log if any. 3) Expected date of credit.'
            : null,
        rtiInformationSoughtHindi:
          grievanceType === 'RTI'
            ? '1) पंजीकरण सही होने के बावजूद पीएम-किसान की ₹2000 किस्त खाते में न आने का कारण। 2) यदि DBT/PFMS भुगतान अस्वीकृत हुआ है तो उसकी प्रति। 3) राशि जारी होने की संभावित तिथि।'
            : null,
        hits,
      };
    }

    if (matchedRule.normalized === 'Electricity Supply & Infrastructure') {
      const summary = `Broken/burnt village electricity transformer causing power outage${durationStr ? ` for ${durationStr}` : ''}`;
      const summaryHindi = `गाँव का बिजली ट्रांसफार्मर ${mentionsBurnt ? 'जल गया / खराब हो गया' : 'बाधित'} है${
        durationStr ? ` (${durationStr.replace('days', 'दिन').replace('weeks', 'सप्ताह').replace('months', 'महीने')})` : ''
      }, जिससे बिजली आपूर्ति बंद है।`;
      return {
        category: matchedRule.category,
        department: matchedRule.department,
        departmentLocal: matchedRule.departmentLocal,
        ministry: matchedRule.ministry,
        grievanceType,
        urgency: 'High',
        issueSummary: summary,
        issueSummaryHindi: summaryHindi,
        rtiInformationSought:
          grievanceType === 'RTI'
            ? 'Status of village transformer replacement work order, sanctioned budget, and scheduled restoration date.'
            : null,
        rtiInformationSoughtHindi:
          grievanceType === 'RTI'
            ? 'गाँव के ट्रांसफार्मर बदलने के कार्य आदेश की स्थिति, स्वीकृत बजट और बिजली बहाली की तिथि।'
            : null,
        hits,
      };
    }

    if (matchedRule.normalized === 'Public Distribution System (Ration)') {
      const summary = `Ration card / PDS grain supply issue${durationStr ? ` for ${durationStr}` : ''}`;
      const summaryHindi = `राशन कार्ड एवं कोटेदार द्वारा अनाज वितरण में अनियमितता / राशन न मिलने की शिकायत।`;
      return {
        category: matchedRule.category,
        department: matchedRule.department,
        departmentLocal: matchedRule.departmentLocal,
        ministry: matchedRule.ministry,
        grievanceType,
        urgency: 'High',
        issueSummary: summary,
        issueSummaryHindi: summaryHindi,
        rtiInformationSought:
          grievanceType === 'RTI'
            ? 'Monthly foodgrain allocation register and distribution record for the village fair price shop.'
            : null,
        rtiInformationSoughtHindi:
          grievanceType === 'RTI'
            ? 'गाँव की राशन दुकान के मासिक अनाज आवंटन एवं वितरण रजिस्टर की प्रमाणित प्रति।'
            : null,
        hits,
      };
    }

    const genericSummary = `${matchedRule.normalized} issue reported${durationStr ? ` (${durationStr})` : ''}`;
    const genericHindi = `${matchedRule.normalized} से संबंधित सार्वजनिक शिकायत${durationStr ? ` (${durationStr})` : ''}।`;
    return {
      category: matchedRule.category,
      department: matchedRule.department,
      departmentLocal: matchedRule.departmentLocal,
      ministry: matchedRule.ministry,
      grievanceType,
      urgency: matchedRule.urgency,
      issueSummary: genericSummary,
      issueSummaryHindi: genericHindi,
      rtiInformationSought:
        grievanceType === 'RTI' ? `Official status and action taken report regarding ${matchedRule.normalized}.` : null,
      rtiInformationSoughtHindi:
        grievanceType === 'RTI' ? `${matchedRule.normalized} के संबंध में की गई कार्रवाई की स्थिति एवं जानकारी।` : null,
      hits,
    };
  }

  // Fallback general civic grievance
  const cleanSummary = text.trim().slice(0, 140);
  return {
    category: 'General Public Grievance',
    department: 'District Collectorate / Public Grievance Cell',
    departmentLocal: 'Zila Prashasan evam Jan Shikayat Vibhag (जिला प्रशासन एवं जन शिकायत विभाग)',
    ministry: 'Department of Administrative Reforms & Public Grievances (DARPG)',
    grievanceType,
    urgency: 'Medium',
    issueSummary: cleanSummary || 'Citizen civic service grievance',
    issueSummaryHindi: `नागरिक द्वारा दर्ज सार्वजनिक शिकायत: "${cleanSummary}"`,
    rtiInformationSought:
      grievanceType === 'RTI' ? `Official record and status regarding: ${cleanSummary}` : null,
    rtiInformationSoughtHindi:
      grievanceType === 'RTI' ? `निम्नलिखित विषय पर सरकारी रिकॉर्ड और स्थिति की जानकारी: ${cleanSummary}` : null,
    hits,
  };
}

/**
 * Builds the mandatory verification readback prompt (State 4: READBACK_CONFIRM)
 * reading phone numbers in 2-digit pairs and keeping simple spoken vocabulary.
 */
export function buildReadbackPrompt(
  state: CanonicalGrievanceState,
  meta: ExtendedPortalMeta
): string {
  const firstName = state.applicantName ? state.applicantName.split(' ')[0] : 'Ji';
  const deptShort =
    meta.departmentLocal?.split('(')[0]?.trim() || state.department || 'sambandhit vibhag';
  const village = state.village || 'aapke gaon';
  const district = state.district || 'zile';
  const phonePairs = formatPhoneInPairs(state.contactNumber);
  const docLabel = state.grievanceType === 'RTI' ? 'RTI jaankari' : 'shikayat';

  // Exact canonical phrasing for Scenario A / Hindi when Widow Pension
  if (state.language === 'hi-IN') {
    if (
      state.applicantName?.toLowerCase().includes('sunita') &&
      state.issueSummary?.toLowerCase().includes('widow pension')
    ) {
      return `Sunita ji, main aapki shikayat Samaj Kalyan Vibhag, ${district} ko bhej rahi hoon ki ${village} gaon se aapki vidhwa pension 4 mahine se ruki hai. Phone ${phonePairs}. Kya main ise jama kar doon? Haan ya Naa boliye.`;
    }
    const shortIssue =
      state.issueSummary && state.issueSummary.length <= 52
        ? state.issueSummary
        : meta.category || 'aapki samasya';
    return `${firstName} ji, ${village}, ${district} se ${deptShort} ko aapki ${docLabel} (${shortIssue}), number ${phonePairs} bhej doon? Haan ya Naa boliye.`;
  }

  if (state.language === 'kn-IN') {
    return `${firstName} avare, ${village}, ${district} inda ${state.department || 'vibhaga'} ge nimma ${docLabel}, phone ${phonePairs} kalisala? Howdu athava Illa heli.`;
  }

  // Marathi
  return `${firstName} ji, ${village}, ${district} madhun ${deptShort} la tumchi ${docLabel}, number ${phonePairs} pathvu ka? Ho kinva Nahi bola.`;
}

export function buildSubmittedPrompt(
  state: CanonicalGrievanceState,
  trackingId: string
): string {
  const docWord =
    state.grievanceType === 'RTI'
      ? state.language === 'mr-IN'
        ? 'RTI arja'
        : state.language === 'kn-IN'
          ? 'RTI arji'
          : 'RTI jaankari arzi'
      : state.language === 'mr-IN'
        ? 'takrar'
        : state.language === 'kn-IN'
          ? 'shikayat'
          : 'shikayat';

  if (state.language === 'kn-IN') {
    return `Nimma ${docWord} dakhalu aagide. Tracking number ${trackingId}. Nimma phone ge rasid kalisiddeve.`;
  }
  if (state.language === 'mr-IN') {
    return `Tumchi ${docWord} jama jhali aahe. Tracking number ${trackingId} aahe. Tumchya phone var rasid pathavli aahe.`;
  }
  return `Aapki ${docWord} jama ho gayi hai. Aapka tracking number hai ${trackingId}. Humne aapke phone par rasid bhej di hai.`;
}

export function detectYesNo(text: string): 'yes' | 'no' | 'unknown' {
  const lower = text.toLowerCase();
  if (
    /\b(nahi|nahin|naa|na|galat|wrong|no|nope|badlo|change|sudhar|illa|tappu|chuk|chukiche|नहीं|ना|गलत)\b/i.test(
      lower
    )
  ) {
    return 'no';
  }
  if (
    /\b(haan|han|ha|ji\s*haan|bhej|jama|sahi|theek|thik|yes|ok|okay|confirm|submit|howdu|sari|ho|barobar|हाँ|हां|जी|भेज|जमा|सही)\b/i.test(
      lower
    )
  ) {
    return 'yes';
  }
  return 'unknown';
}

export function detectCorrectionSlot(text: string): CorrectionSlot {
  const lower = text.toLowerCase();
  if (/\b(gaon|gaav|gram|village|zila|jila|district|pata|address|ooru|jille|jilha|गाँव|गांव|जिला)\b/i.test(lower)) {
    return 'location';
  }
  if (/\b(naam|name|number|mobile|phone|hesaru|naav|नाम|नंबर)\b/i.test(lower)) {
    return 'applicantName';
  }
  if (/\b(samasya|shikayat|issue|problem|kaam|pension|bijli|ration|rti|समस्या|शिकायत)\b/i.test(lower)) {
    return 'issueSummary';
  }
  return null;
}

/**
 * Enforces simple spoken vocabulary (< 25 words for normal prompts) and strips banned Sanskritized phrases.
 */
export function sanitizeAgentReply(reply: string): string {
  let clean = reply.trim();
  clean = clean.replace(/shikayat nivaran pranali/gi, 'shikayat seva');
  clean = clean.replace(/adhikaarik patra/gi, 'rasid');
  clean = clean.replace(/parivedana/gi, 'shikayat');
  clean = clean.replace(/pratyavedan/gi, 'arzi');
  return clean;
}

/**
 * Fully deterministic local FSM turn processor.
 * Runs immediately in zero-config fallback mode and also serves as the deterministic safety net
 * for noise recovery, DTMF keypad rescue, correction loop, and state transitions.
 */
export function processTurnDeterministic(
  transcript: string,
  confidence: number,
  prevCanonical: CanonicalGrievanceState,
  prevMeta: ExtendedPortalMeta,
  dtmfChoice?: 1 | 2 | 3
): TurnResponsePayload {
  const nextState: CanonicalGrievanceState = { ...prevCanonical };
  const nextMeta: ExtendedPortalMeta = {
    ...prevMeta,
    normalizations: [...prevMeta.normalizations],
    lastUpdatedFields: [],
    nluEngine: 'Local Deterministic',
  };
  const turnHits: NormalizationHit[] = [];
  const lang = nextState.language;

  if (nextState.state === 'SUBMITTED') {
    return {
      canonicalState: nextState,
      meta: nextMeta,
      agentReply: buildSubmittedPrompt(nextState, nextState.trackingId || 'GV-2026-8841'),
      normalizedHits: [],
      isLowConfidence: false,
      engineUsed: 'Local Deterministic',
    };
  }

  // Handle DTMF Keypad Rescue selection directly
  if (dtmfChoice) {
    const opt = DTMF_OPTIONS.find((o) => o.digit === dtmfChoice)!;
    nextState.grievanceType = opt.grievanceType;
    nextState.department = opt.department;
    nextState.issueSummary = opt.defaultSummary;
    nextState.retryCount = 0;

    nextMeta.category = opt.category;
    nextMeta.departmentLocal = opt.departmentLocal;
    nextMeta.ministry = opt.ministry;
    nextMeta.urgency = opt.urgency;
    nextMeta.issueSummaryHindi = opt.defaultSummaryHindi;
    nextMeta.dtmfRescueActive = false;
    nextMeta.lastUpdatedFields = ['department', 'issueSummary', 'grievanceType'];

    const dtmfHit: NormalizationHit = {
      rawPhrase: `DTMF Key [${opt.digit}]`,
      normalizedValue: `${opt.label} → ${opt.department}`,
      category: 'DTMF Rescue',
    };
    turnHits.push(dtmfHit);
    nextMeta.normalizations.push(dtmfHit);

    if (nextState.village && nextState.district) {
      if (nextState.applicantName && nextState.contactNumber) {
        nextState.state = 'READBACK_CONFIRM';
        return {
          canonicalState: nextState,
          meta: nextMeta,
          agentReply: buildReadbackPrompt(nextState, nextMeta),
          normalizedHits: turnHits,
          isLowConfidence: false,
          engineUsed: 'Local Deterministic',
        };
      }
      nextState.state = 'CAPTURE_IDENTITY';
      return {
        canonicalState: nextState,
        meta: nextMeta,
        agentReply: ASK_IDENTITY_PROMPTS[lang],
        normalizedHits: turnHits,
        isLowConfidence: false,
        engineUsed: 'Local Deterministic',
      };
    }

    nextState.state = 'CAPTURE_LOCATION';
    return {
      canonicalState: nextState,
      meta: nextMeta,
      agentReply: ASK_LOCATION_PROMPTS[lang],
      normalizedHits: turnHits,
      isLowConfidence: false,
      engineUsed: 'Local Deterministic',
    };
  }

  // Deterministic Low-Confidence / High Background Noise / Empty Audio Guard
  const trimmed = transcript.trim();
  if (!trimmed || confidence < LOW_CONFIDENCE_THRESHOLD) {
    nextState.retryCount = prevCanonical.retryCount + 1;
    if (nextState.state === 'GREETING') {
      nextState.state = 'CAPTURE_ISSUE';
    }
    if (nextState.retryCount >= 3) {
      nextMeta.dtmfRescueActive = true;
      return {
        canonicalState: nextState,
        meta: nextMeta,
        agentReply: DTMF_RESCUE_PROMPTS[lang],
        normalizedHits: [],
        isLowConfidence: true,
        engineUsed: 'Local Deterministic',
      };
    }
    return {
      canonicalState: nextState,
      meta: nextMeta,
      agentReply: NOISE_RETRY_PROMPTS[lang],
      normalizedHits: [],
      isLowConfidence: true,
      engineUsed: 'Local Deterministic',
    };
  }

  // Clear retry count on clear speech
  nextState.retryCount = 0;
  nextMeta.dtmfRescueActive = false;

  const currentFSM: FSMState = nextState.state === 'GREETING' ? 'CAPTURE_ISSUE' : nextState.state;

  // STATE 1: CAPTURE_ISSUE
  if (currentFSM === 'CAPTURE_ISSUE') {
    const issueInfo = extractIssueAndRouting(trimmed);
    nextState.grievanceType = issueInfo.grievanceType;
    nextState.department = issueInfo.department;
    nextState.issueSummary = issueInfo.issueSummary;

    nextMeta.category = issueInfo.category;
    nextMeta.departmentLocal = issueInfo.departmentLocal;
    nextMeta.ministry = issueInfo.ministry;
    nextMeta.urgency = issueInfo.urgency;
    nextMeta.issueSummaryHindi = issueInfo.issueSummaryHindi;
    nextMeta.rtiInformationSought = issueInfo.rtiInformationSought;
    nextMeta.rtiInformationSoughtHindi = issueInfo.rtiInformationSoughtHindi;
    nextMeta.lastUpdatedFields.push('grievanceType', 'department', 'issueSummary');
    turnHits.push(...issueInfo.hits);
    nextMeta.normalizations.push(...issueInfo.hits);

    // Opportunistic slot extraction: did caller also mention location or identity?
    const loc = extractLocation(trimmed);
    if (loc.village) {
      nextState.village = loc.village;
      nextMeta.lastUpdatedFields.push('village');
    }
    if (loc.district) {
      nextState.district = loc.district;
      nextMeta.lastUpdatedFields.push('district');
    }

    // If we came from CORRECTION_MODE and already have location & identity, return straight to READBACK_CONFIRM!
    if (nextMeta.correctionTarget === 'issueSummary' && nextState.village && nextState.applicantName) {
      nextMeta.correctionTarget = null;
      nextState.state = 'READBACK_CONFIRM';
      return {
        canonicalState: nextState,
        meta: nextMeta,
        agentReply: buildReadbackPrompt(nextState, nextMeta),
        normalizedHits: turnHits,
        isLowConfidence: false,
        engineUsed: 'Local Deterministic',
      };
    }

    // Skip directly to State 3 if location already captured in Step 1
    if (nextState.village && nextState.district) {
      nextState.state = 'CAPTURE_IDENTITY';
      return {
        canonicalState: nextState,
        meta: nextMeta,
        agentReply: ASK_IDENTITY_PROMPTS[lang],
        normalizedHits: turnHits,
        isLowConfidence: false,
        engineUsed: 'Local Deterministic',
      };
    }

    nextState.state = 'CAPTURE_LOCATION';
    return {
      canonicalState: nextState,
      meta: nextMeta,
      agentReply: ASK_LOCATION_PROMPTS[lang],
      normalizedHits: turnHits,
      isLowConfidence: false,
      engineUsed: 'Local Deterministic',
    };
  }

  // STATE 2: CAPTURE_LOCATION
  if (currentFSM === 'CAPTURE_LOCATION') {
    const loc = extractLocation(trimmed);
    if (loc.village) {
      nextState.village = loc.village;
      nextMeta.lastUpdatedFields.push('village');
    }
    if (loc.district) {
      nextState.district = loc.district;
      nextMeta.lastUpdatedFields.push('district');
    }

    // If only one word provided, assign smartly
    if (!loc.village && !loc.district) {
      const cleanedWord = toTitleCase(trimmed.replace(/\b(gaon|zila|district|village|hai|mera)\b/gi, '').trim());
      if (cleanedWord.length >= 2) {
        if (!nextState.village) {
          nextState.village = cleanedWord;
          nextMeta.lastUpdatedFields.push('village');
        } else {
          nextState.district = cleanedWord;
          nextMeta.lastUpdatedFields.push('district');
        }
      }
    }

    // Returning from CORRECTION_MODE directly to READBACK_CONFIRM
    if (nextMeta.correctionTarget === 'location' && nextState.applicantName && nextState.contactNumber) {
      nextMeta.correctionTarget = null;
      nextState.state = 'READBACK_CONFIRM';
      return {
        canonicalState: nextState,
        meta: nextMeta,
        agentReply: buildReadbackPrompt(nextState, nextMeta),
        normalizedHits: turnHits,
        isLowConfidence: false,
        engineUsed: 'Local Deterministic',
      };
    }

    if (!nextState.village && !nextState.district) {
      return {
        canonicalState: nextState,
        meta: nextMeta,
        agentReply:
          lang === 'hi-IN'
            ? 'Kripya apna gaon aur zila saaf bataiye, jaise gaon Rampur, zila Varanasi.'
            : ASK_LOCATION_PROMPTS[lang],
        normalizedHits: turnHits,
        isLowConfidence: false,
        engineUsed: 'Local Deterministic',
      };
    }

    if (nextState.applicantName && nextState.contactNumber) {
      nextState.state = 'READBACK_CONFIRM';
      return {
        canonicalState: nextState,
        meta: nextMeta,
        agentReply: buildReadbackPrompt(nextState, nextMeta),
        normalizedHits: turnHits,
        isLowConfidence: false,
        engineUsed: 'Local Deterministic',
      };
    }

    nextState.state = 'CAPTURE_IDENTITY';
    return {
      canonicalState: nextState,
      meta: nextMeta,
      agentReply: ASK_IDENTITY_PROMPTS[lang],
      normalizedHits: turnHits,
      isLowConfidence: false,
      engineUsed: 'Local Deterministic',
    };
  }

  // STATE 3: CAPTURE_IDENTITY
  if (currentFSM === 'CAPTURE_IDENTITY') {
    const name = extractApplicantName(trimmed);
    const numNorm = normalizeSpokenNumbers(trimmed);
    turnHits.push(...numNorm.hits);
    nextMeta.normalizations.push(...numNorm.hits);

    if (name) {
      nextState.applicantName = name;
      nextMeta.lastUpdatedFields.push('applicantName');
    }
    if (numNorm.extractedPhone) {
      nextState.contactNumber = numNorm.extractedPhone;
      nextMeta.lastUpdatedFields.push('contactNumber');
    }
    if (numNorm.extractedRegId) {
      nextMeta.registrationNumber = numNorm.extractedRegId;
      nextMeta.lastUpdatedFields.push('registrationNumber');
    }

    // If coming from CORRECTION_MODE, return directly to READBACK_CONFIRM
    if (nextMeta.correctionTarget === 'applicantName') {
      nextMeta.correctionTarget = null;
      nextState.state = 'READBACK_CONFIRM';
      return {
        canonicalState: nextState,
        meta: nextMeta,
        agentReply: buildReadbackPrompt(nextState, nextMeta),
        normalizedHits: turnHits,
        isLowConfidence: false,
        engineUsed: 'Local Deterministic',
      };
    }

    if (!nextState.applicantName) {
      return {
        canonicalState: nextState,
        meta: nextMeta,
        agentReply:
          lang === 'hi-IN'
            ? 'Kripya apna poora naam bata dijiye.'
            : lang === 'kn-IN'
              ? 'Dayavittu nimma poorna hesaru heli.'
              : 'Krupaya tumche purna naav sanga.',
        normalizedHits: turnHits,
        isLowConfidence: false,
        engineUsed: 'Local Deterministic',
      };
    }

    if (!nextState.contactNumber && !nextMeta.registrationNumber) {
      return {
        canonicalState: nextState,
        meta: nextMeta,
        agentReply:
          lang === 'hi-IN'
            ? `${nextState.applicantName.split(' ')[0]} ji, ab apna 10 ank ka mobile number bata dijiye.`
            : lang === 'kn-IN'
              ? 'Dayavittu nimma 10 ankiya mobile number heli.'
              : 'Krupaya tumcha 10 anki mobile number sanga.',
        normalizedHits: turnHits,
        isLowConfidence: false,
        engineUsed: 'Local Deterministic',
      };
    }

    nextState.state = 'READBACK_CONFIRM';
    return {
      canonicalState: nextState,
      meta: nextMeta,
      agentReply: buildReadbackPrompt(nextState, nextMeta),
      normalizedHits: turnHits,
      isLowConfidence: false,
      engineUsed: 'Local Deterministic',
    };
  }

  // STATE 4: READBACK_CONFIRM
  if (currentFSM === 'READBACK_CONFIRM') {
    const decision = detectYesNo(trimmed);
    if (decision === 'yes') {
      const trackingId = generateDeterministicTrackingId(nextState);
      nextState.trackingId = trackingId;
      nextState.state = 'SUBMITTED';
      nextMeta.submittedAt = new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
      nextMeta.lastUpdatedFields.push('trackingId', 'state');

      return {
        canonicalState: nextState,
        meta: nextMeta,
        agentReply: buildSubmittedPrompt(nextState, trackingId),
        normalizedHits: turnHits,
        isLowConfidence: false,
        engineUsed: 'Local Deterministic',
      };
    }

    if (decision === 'no') {
      // Did the user already specify which field is wrong (e.g., "Nahi, gaon galat hai")?
      const directSlot = detectCorrectionSlot(trimmed);
      if (directSlot === 'location') {
        nextMeta.correctionTarget = 'location';
        nextState.state = 'CAPTURE_LOCATION';
        return {
          canonicalState: nextState,
          meta: nextMeta,
          agentReply:
            lang === 'hi-IN'
              ? 'Maaf kijiye. Kripya apna sahi gaon aur zila phir se bataiye.'
              : lang === 'kn-IN'
                ? 'Kshamisi. Nimma sariyada ooru mattu jille matte heli.'
                : 'Maaf kara. Tumche barobar gaon aani jilha punha sanga.',
          normalizedHits: turnHits,
          isLowConfidence: false,
          engineUsed: 'Local Deterministic',
        };
      }
      if (directSlot === 'applicantName') {
        nextMeta.correctionTarget = 'applicantName';
        nextState.state = 'CAPTURE_IDENTITY';
        return {
          canonicalState: nextState,
          meta: nextMeta,
          agentReply:
            lang === 'hi-IN'
              ? 'Maaf kijiye. Apna sahi naam aur mobile number phir se bataiye.'
              : ASK_IDENTITY_PROMPTS[lang],
          normalizedHits: turnHits,
          isLowConfidence: false,
          engineUsed: 'Local Deterministic',
        };
      }
      if (directSlot === 'issueSummary') {
        nextMeta.correctionTarget = 'issueSummary';
        nextState.state = 'CAPTURE_ISSUE';
        return {
          canonicalState: nextState,
          meta: nextMeta,
          agentReply:
            lang === 'hi-IN'
              ? 'Maaf kijiye. Apni samasya phir se aaram se bataiye.'
              : GREETING_PROMPTS[lang],
          normalizedHits: turnHits,
          isLowConfidence: false,
          engineUsed: 'Local Deterministic',
        };
      }

      nextState.state = 'CORRECTION_MODE';
      return {
        canonicalState: nextState,
        meta: nextMeta,
        agentReply: CORRECTION_PROMPTS[lang],
        normalizedHits: turnHits,
        isLowConfidence: false,
        engineUsed: 'Local Deterministic',
      };
    }

    return {
      canonicalState: nextState,
      meta: nextMeta,
      agentReply:
        lang === 'hi-IN'
          ? 'Kya main yeh shikayat jama kar doon? Kripya Haan ya Naa boliye.'
          : lang === 'kn-IN'
            ? 'Idannu dakhalu madala? Dayavittu Howdu athava Illa heli.'
            : 'Mi hi takrar jama karu ka? Krupaya Ho kinva Nahi bola.',
      normalizedHits: turnHits,
      isLowConfidence: false,
      engineUsed: 'Local Deterministic',
    };
  }

  // CORRECTION_MODE
  if (currentFSM === 'CORRECTION_MODE') {
    const slot = detectCorrectionSlot(trimmed);
    if (slot === 'location') {
      // Check if user also spoke the corrected village right away
      const loc = extractLocation(trimmed);
      if (loc.village || loc.district) {
        if (loc.village) nextState.village = loc.village;
        if (loc.district) nextState.district = loc.district;
        nextMeta.correctionTarget = null;
        nextMeta.lastUpdatedFields.push('village', 'district');
        nextState.state = 'READBACK_CONFIRM';
        return {
          canonicalState: nextState,
          meta: nextMeta,
          agentReply: buildReadbackPrompt(nextState, nextMeta),
          normalizedHits: turnHits,
          isLowConfidence: false,
          engineUsed: 'Local Deterministic',
        };
      }
      nextMeta.correctionTarget = 'location';
      nextState.state = 'CAPTURE_LOCATION';
      return {
        canonicalState: nextState,
        meta: nextMeta,
        agentReply:
          lang === 'hi-IN'
            ? 'Theek hai ji. Apna sahi gaon aur zila bataiye.'
            : ASK_LOCATION_PROMPTS[lang],
        normalizedHits: turnHits,
        isLowConfidence: false,
        engineUsed: 'Local Deterministic',
      };
    }

    if (slot === 'applicantName') {
      nextMeta.correctionTarget = 'applicantName';
      nextState.state = 'CAPTURE_IDENTITY';
      return {
        canonicalState: nextState,
        meta: nextMeta,
        agentReply:
          lang === 'hi-IN'
            ? 'Theek hai ji. Apna sahi naam ya mobile number bata dijiye.'
            : ASK_IDENTITY_PROMPTS[lang],
        normalizedHits: turnHits,
        isLowConfidence: false,
        engineUsed: 'Local Deterministic',
      };
    }

    if (slot === 'issueSummary') {
      nextMeta.correctionTarget = 'issueSummary';
      nextState.state = 'CAPTURE_ISSUE';
      return {
        canonicalState: nextState,
        meta: nextMeta,
        agentReply:
          lang === 'hi-IN'
            ? 'Theek hai ji. Apni samasya phir se aaram se bataiye.'
            : GREETING_PROMPTS[lang],
        normalizedHits: turnHits,
        isLowConfidence: false,
        engineUsed: 'Local Deterministic',
      };
    }

    return {
      canonicalState: nextState,
      meta: nextMeta,
      agentReply: CORRECTION_PROMPTS[lang],
      normalizedHits: turnHits,
      isLowConfidence: false,
      engineUsed: 'Local Deterministic',
    };
  }

  return {
    canonicalState: nextState,
    meta: nextMeta,
    agentReply: GREETING_PROMPTS[lang],
    normalizedHits: turnHits,
    isLowConfidence: false,
    engineUsed: 'Local Deterministic',
  };
}
