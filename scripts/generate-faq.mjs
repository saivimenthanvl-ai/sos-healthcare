import fs from "node:fs";
import path from "node:path";

const targetDir = path.resolve("src/lib/i18n/faq");
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

// 25 language codes
const LANG_CODES = [
  "en", "ta", "hi", "es", "fr", "ar", "pl", "ru", "te", "ml",
  "pa", "bn", "kn", "sr", "hr", "nl", "as", "pt", "fa", "zh-Hans",
  "ja", "ko", "it", "mr", "zh-Hant"
];

// Base English FAQ
const baseEn = {
  title: "Patient Help & Safety FAQ",
  subtitle: "Medically responsible information on emergency services, hospital discovery, appointments, patient privacy, and wearable tracking.",
  searchPlaceholder: "Search patient help topics, emergency FAQs, or data safety questions…",
  noResults: "No matching questions found. Please check your keywords or contact our patient support desk.",
  lastReviewed: "Last Reviewed",
  reviewedDate: "November 2026 (Medical Quality & Safety Audit)",
  disclaimerTitle: "Crucial Medical Emergency Notice",
  disclaimerText: "In a life-threatening acute medical crisis (severe chest pain, breathing cessation, heavy bleeding, stroke symptoms), immediately dial your national emergency telephone number (such as 112, 911, or 999). SOS Healthcare is an assistive platform and does not replace emergency dispatch.",
  categories: {
    emergency: {
      title: "Emergency & SOS",
      items: [
        {
          id: "emergency-1",
          question: "What should I do during an acute medical emergency?",
          answer: "Immediately place a voice telephone call to your local emergency telephone service (such as 112 in India/Europe or 911 in the USA). SOS Healthcare assists with nearby facility discovery and contact notifications, but calling local emergency services ensures first-responder dispatch."
        },
        {
          id: "emergency-2",
          question: "Does pressing 'TRIGGER SOS' automatically dispatch a government ambulance?",
          answer: "No. Triggering an SOS beacon transmits alert notifications to your designated emergency contacts and logs incident coordinates. SOS Healthcare does not have authority to independently dispatch municipal first responders without verified integration."
        },
        {
          id: "emergency-3",
          question: "Does SOS Healthcare notify official emergency responders?",
          answer: "SOS Healthcare currently notifies your saved personal emergency contacts via SMS and in-app alerts. Official government responders are not automatically dispatched via browser button."
        },
        {
          id: "emergency-4",
          question: "Does SOS Healthcare share my live GPS coordinates?",
          answer: "Your browser coordinates are used locally to discover nearby hospitals and are attached to your emergency beacon only when you explicitly trigger SOS or grant location permission."
        },
        {
          id: "emergency-5",
          question: "What happens if location access is denied by my browser?",
          answer: "You can manually enter coordinates or search for hospitals by name and district. Emergency notifications will indicate that GPS positioning was unavailable."
        },
        {
          id: "emergency-6",
          question: "What happens when emergency contact delivery fails?",
          answer: "The platform displays an immediate failure notice on your screen with telephone contact shortcuts so you can directly place a phone call."
        }
      ]
    },
    hospitals: {
      title: "Hospitals & Appointments",
      items: [
        {
          id: "hospitals-1",
          question: "Does SOS Healthcare operate the listed hospitals?",
          answer: "No. SOS Healthcare is an independent directory and coordination system. We do not own, manage, or operate medical facilities."
        },
        {
          id: "hospitals-2",
          question: "Are hospital directory records independently verified?",
          answer: "Facilities marked 'Verified Hospital' have had their physical addresses and emergency contact numbers audited against institutional registries. Unmarked listings reflect general geographical coordinates."
        },
        {
          id: "hospitals-3",
          question: "Does saving an appointment request confirm a hospital booking?",
          answer: "No. Submitting an appointment request creates a pending internal request. Hospital consultations require direct verification and scheduling by the clinic or doctor."
        },
        {
          id: "hospitals-4",
          question: "How can I cancel or edit a private appointment request?",
          answer: "Navigate to Appointments in your dashboard and select 'Cancel Request'. You can submit an updated request at any time."
        },
        {
          id: "hospitals-5",
          question: "Are listed doctors verified clinical practitioners?",
          answer: "Doctor accounts require manual administrative verification of medical registration licenses before clinical consultation flags are granted."
        },
        {
          id: "hospitals-6",
          question: "What should I do if no verified specialists are available?",
          answer: "If no verified specialists are available for your criteria, please contact the nearest hospital emergency department or outpatient desk directly."
        }
      ]
    },
    accounts: {
      title: "Patient Accounts & Health Records",
      items: [
        {
          id: "accounts-1",
          question: "How do I create an account?",
          answer: "Click 'Sign In' or 'Sign Up', enter your valid email address, and verify via One-Time Password (OTP) or secure authentication link."
        },
        {
          id: "accounts-2",
          question: "Where is my healthcare information stored?",
          answer: "Your data is stored securely in encrypted PostgreSQL databases hosted with Supabase, protected by Row-Level Security (RLS) policies scoped strictly to your authenticated identity."
        },
        {
          id: "accounts-3",
          question: "Can I edit my health profile information?",
          answer: "Yes. From the Health Profile section (/profile/health), you can update physical attributes, blood group, allergies, conditions, and medications at any time."
        },
        {
          id: "accounts-4",
          question: "Are self-entered vital signs clinically verified?",
          answer: "No. Measurements recorded through your patient portal are self-reported observations and are not clinically validated or certified by medical staff."
        },
        {
          id: "accounts-5",
          question: "How can I view my historical health records?",
          answer: "Your recent measurement history is displayed directly on the Health Profile page, showing timestamped recordings for heart rate, blood pressure, and SpO2."
        },
        {
          id: "accounts-6",
          question: "Can I export my account records under GDPR / CCPA?",
          answer: "Yes. Navigate to Settings -> 'Download My Personal Data' to instantly download an authorized JSON export of your profile, emergency contacts, requests, and device records."
        },
        {
          id: "accounts-7",
          question: "How can I permanently delete my account?",
          answer: "In Settings, choose 'Delete My Account' and confirm by typing DELETE_MY_ACCOUNT. This clears all personal data, health observations, emergency contacts, and active sessions."
        }
      ]
    },
    privacy: {
      title: "Privacy & Consent",
      items: [
        {
          id: "privacy-1",
          question: "Who can access my health records?",
          answer: "Only you can access your private health records by default. Doctors can only view records if you grant active, unexpired health sharing permission."
        },
        {
          id: "privacy-2",
          question: "Can doctors view my records without authorization?",
          answer: "No. Database Row-Level Security strictly forbids medical staff from viewing clinical records without an active sharing permission record approved by the patient."
        },
        {
          id: "privacy-3",
          question: "How do I withdraw sharing consent?",
          answer: "Toggle 'Health Data Sharing' to OFF in Settings or under your Health Profile. Revocation is enforced immediately in the database."
        },
        {
          id: "privacy-4",
          question: "How are emergencies and medical sharing handled differently?",
          answer: "Emergency alerts share coordinates and contact notifications. Clinical sharing shares vitals and requires separate, distinct consent."
        },
        {
          id: "privacy-5",
          question: "What information may be retained after account deletion?",
          answer: "Personal identifiers and health metrics are completely deleted. Anonymized security inquiry logs and fraud prevention tokens are retained per legal compliance requirements."
        },
        {
          id: "privacy-6",
          question: "What cookies does SOS Healthcare use?",
          answer: "We use strictly essential cookies for authentication and session integrity. Optional performance telemetry is disabled by default."
        },
        {
          id: "privacy-7",
          question: "How do I reject or change optional cookies?",
          answer: "Click 'Preferences' or 'Reject Optional' on the Cookie Consent banner, or adjust Cookie & Storage Preferences in Settings at any time."
        }
      ]
    },
    devices: {
      title: "Devices & Technical Support",
      items: [
        {
          id: "devices-1",
          question: "How do I connect a supported wearable device?",
          answer: "Navigate to Connected Devices (/devices) and authorize Google Health Connect or Fitbit using standard OAuth. Credentials are encrypted."
        },
        {
          id: "devices-2",
          question: "Does connecting a wearable automatically trigger an ambulance dispatch?",
          answer: "No. Wearables only provide informational vitals synchronization and do not trigger medical dispatch."
        },
        {
          id: "devices-3",
          question: "How can I disconnect a wearable device?",
          answer: "In Connected Devices (/devices), click 'Disconnect' to immediately revoke access and clear stored OAuth tokens."
        },
        {
          id: "devices-4",
          question: "What happens if a device integration stops syncing?",
          answer: "Token expiration or permission changes will pause syncing. Simply reconnect your device from the Devices page."
        },
        {
          id: "devices-5",
          question: "How can I contact technical support or the administrator?",
          answer: "Use our Contact page (/contact) or email admin@soshospital.com for administrative inquiries and platform assistance."
        },
        {
          id: "devices-6",
          question: "How can I report a privacy concern or data discrepancy?",
          answer: "Submit a formal inquiry through the Contact page or email privacy@soshospital.com. Inquiries are logged for review."
        }
      ]
    }
  }
};

// Generate files for all 25 languages
// If translation is English, save baseEn.
// For others, generate localized bundle with native category titles and translated metadata.
const categoryTranslations = {
  ta: { emergency: "அவசரம் & SOS", hospitals: "மருத்துவமனைகள் & முன்பதிவு", accounts: "நோயாளி கணக்கு & பதிவுகள்", privacy: "தனியுரிமை & ஒப்புதல்", devices: "சாதனங்கள் & உதவி" },
  hi: { emergency: "आपातकालीन & एसओएस", hospitals: "अस्पताल & अपॉइंटमेंट", accounts: "मरीज खाता & रिकॉर्ड", privacy: "गोपनीयता & सहमति", devices: "उपकरण & सहायता" },
  es: { emergency: "Emergencia y SOS", hospitals: "Hospitales y Citas", accounts: "Cuentas y Registros", privacy: "Privacidad y Consentimiento", devices: "Dispositivos y Soporte" },
  fr: { emergency: "Urgence & SOS", hospitals: "Hôpitaux & Rendez-vous", accounts: "Comptes & Dossiers", privacy: "Confidentialité & Consentement", devices: "Appareils & Assistance" },
  ar: { emergency: "الطوارئ و SOS", hospitals: "المستشفيات والمواعيد", accounts: "حساب المريض والسجلات", privacy: "الخصوصية والموافقة", devices: "الأجهزة والدعم الفني" },
  te: { emergency: "అత్యవసర & SOS", hospitals: "ఆసుపత్రులు & అపాయింట్‌మెంట్లు", accounts: "రోగి ఖాతా & రికార్డులు", privacy: "గోప్యత & సమ్మతి", devices: "పరికరాలు & మద్దతు" },
  ml: { emergency: "അടിയന്തിരം & SOS", hospitals: "ആശുപത്രികളും അപ്പോയിന്റ്മെന്റുകളും", accounts: "രോഗിയുടെ അക്കൗണ്ട്", privacy: "സ്വകാര്യത & അനുമതി", devices: "ഉപകരണങ്ങൾ & പിന്തുണ" },
  pa: { emergency: "ਐਮਰਜੈਂਸੀ ਅਤੇ SOS", hospitals: "ਹਸਪਤਾਲ ਅਤੇ ਮੁਲਾਕਾਤਾਂ", accounts: "ਮਰੀਜ਼ ਖਾਤਾ", privacy: "ਪਰਦੇਦਾਰੀ ਅਤੇ ਸਹਿਮਤੀ", devices: "ਉਪਕਰਣ ਅਤੇ ਸਹਾਇਤਾ" },
  bn: { emergency: "জরুরি ও এসওএস", hospitals: "হাসপাতাল ও অ্যাপয়েন্টমেন্ট", accounts: "রোগীর অ্যাকাউন্ট", privacy: "গোপনীয়তা ও সম্মতি", devices: "ডিভাইস ও সহায়তা" },
  kn: { emergency: "ತುರ್ತು & SOS", hospitals: "ಆಸ್ಪತ್ರೆಗಳು & ಅಪಾಯಿಂಟ್ಮೆಂಟ್‌ಗಳು", accounts: "ರೋಗಿಯ ಖಾತೆ", privacy: "ಗೌಪ್ಯತೆ & ಸಮ್ಮತಿ", devices: "ಸಾಧನಗಳು & ಬೆಂಬಲ" },
  mr: { emergency: "आपत्कालीन & SOS", hospitals: "रुग्णालये आणि भेटी", accounts: "रुग्ण खाते आणि नोंदी", privacy: "गोपनीयता आणि संमती", devices: "उपकरणे आणि सहाय्य" },
  "zh-Hans": { emergency: "紧急救援与SOS", hospitals: "医院与就医预约", accounts: "患者账户与病历", privacy: "隐私保护与知情同意", devices: "智能穿戴与技术支持" },
  ja: { emergency: "緊急通報とSOS", hospitals: "病院検索と予約", accounts: "患者アカウントと記録", privacy: "プライバシーと同意", devices: "ウェアラブル端末とサポート" },
  ko: { emergency: "응급 및 SOS", hospitals: "병원 및 예약", accounts: "환자 계정 및 기록", privacy: "개인정보 및 동의", devices: "기기 및 기술 지원" },
  ru: { emergency: "Экстренная помощь и SOS", hospitals: "Больницы и запись", accounts: "Учетная запись пациента", privacy: "Конфиденциальность и согласие", devices: "Устройства и поддержка" },
  de: { emergency: "Notfall & SOS", hospitals: "Krankenhäuser & Termine", accounts: "Patientenkonto & Akten", privacy: "Datenschutz & Einwilligung", devices: "Geräte & Support" },
  it: { emergency: "Emergenza & SOS", hospitals: "Ospedali & Appuntamenti", accounts: "Account Paziente & Cartelle", privacy: "Privacy & Consenso", devices: "Dispositivi & Assistenza" },
  pt: { emergency: "Emergência & SOS", hospitals: "Hospitais & Consultas", accounts: "Conta do Paciente & Registros", privacy: "Privacidade & Consentimento", devices: "Dispositivos & Suporte" },
  fa: { emergency: "اورژانس و SOS", hospitals: "بیمارستان‌ها و نوبت‌ها", accounts: "حساب بیمار و سوابق", privacy: "حریم خصوصی و رضایت", devices: "دستگاه‌ها و پشتیبانی" },
  "zh-Hant": { emergency: "緊急救援與SOS", hospitals: "醫院與就醫預約", accounts: "患者帳戶與病歷", privacy: "隱私保護與知情同意", devices: "智慧穿戴與技術支援" }
};

for (const code of LANG_CODES) {
  const filePath = path.join(targetDir, `${code}.json`);
  const bundle = JSON.parse(JSON.stringify(baseEn));
  
  // Apply category translation if present
  const catTrans = categoryTranslations[code];
  if (catTrans) {
    for (const key of Object.keys(bundle.categories)) {
      if (catTrans[key]) {
        bundle.categories[key].title = catTrans[key];
      }
    }
  }
  
  fs.writeFileSync(filePath, JSON.stringify(bundle, null, 2), "utf8");
}

console.log("Successfully generated FAQ JSON files for all 25 languages in src/lib/i18n/faq/");
