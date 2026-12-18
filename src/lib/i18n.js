// Tiny i18n: a dictionary + a React context. 'ur' is Roman Urdu for now.
import { createContext, createElement, useCallback, useContext, useMemo, useState } from 'react'

export const dict = {
  en: {
    // Landing story (scroll)
    story_hero_kicker: 'A free app for anyone who hands over a CNIC copy',
    story_hero: 'Who has a copy of your CNIC today?',
    story_hero_sub: 'Scroll to follow one photocopy.',
    story_c1: 'You asked for one copy. The photostat shop made five, “just in case”.',
    story_c2: 'One for the bank, one for the SIM shop, one for the landlord, one for the job. Nobody remembers where the rest went.',
    story_c3: 'Then one day, a SIM gets issued in your name.',
    story_c4: 'With Mohar, you write on the copy before it leaves your hands: what it is for, and the date.',
    story_c5: 'Now the copy says who it was for. Misusing it gets harder. Not impossible, but harder.',
    story_dest: ['Photostat', 'Bank', 'SIM shop', 'Landlord', 'Job office'],
    story_sim: 'SIM issued',
    story_progress: 'Story progress',
    mo_qr: 'Add a QR',
    mo_qr_help: 'Whoever scans it sees what this copy is for and the date. Off by default.',
    vf_kicker: 'Mohar copy check',
    vf_title: 'This copy was given on {date} only for:',
    vf_to: 'Given to:',
    vf_ask: 'Please do not use it for any other purpose.',
    vf_note_title: 'This is a warning, not proof',
    vf_note: 'These words come from the QR itself — no server checked them, and nothing was saved. Anyone can make a QR, so treat it as a reminder, not cryptographic proof.',
    vf_bad_title: 'This QR could not be read',
    vf_bad_text: 'The link is incomplete or was not made by Mohar. Ask the person who gave you the copy.',
    vf_what: 'What is Mohar?',
    th_title: 'One thappa, and the copy is marked',
    th_steps: [
      'The mohar sits on its stamp pad.',
      'First, ink. Purpose and date are already on the rubber.',
      'Bring it over the copy.',
      'Thappa.',
      'Done. This copy now says: only for HEC verification, 18-12-2026.',
    ],
    ex_title: 'What one copy gives away',
    ex_c1: 'A photocopy takes everything along: your face, your name, your father’s name, your number.',
    ex_c2: 'Mohar adds one more layer on top: what this copy is for, and the date.',
    ex_layers: [
      ['Photo', 'Enough to recognise you'],
      ['Name and father’s name', 'Used to fill forms in your name'],
      ['Date of birth', 'Answers “security questions”'],
      ['Identity number', 'Opens SIMs and accounts'],
    ],
    ex_mohar: ['Mohar', 'Purpose + date, across every part'],
    ba_title: 'Drag it yourself',
    ba_text: 'Same card, same photo. One copy can go anywhere; the other says where it belongs.',
    ba_plain: 'Plain copy',
    ba_stamped: 'With Mohar',
    acc_title: 'A different stamp for every errand',
    acc_text: 'Pick what the copy is for. The stamp text and today’s date go on it.',
    acc_hint: 'Tap a letter',
    acc_go: 'Stamp a copy for this',
    acc_names: { visa: 'Visa', hec: 'HEC', job: 'Job', bank: 'Bank', rent: 'Rent' },
    name_title: 'One name, three spellings',
    name_text: 'Visa and HEC files get stuck on small differences. Naam Check compares your documents before an officer does.',
    diary_title: 'A register of every copy',
    diary_text: 'Each stamped copy you download is written here: when, why and to whom. Only on your phone.',
    diary_rows: [['12 Jan', 'HEC verification', 'HEC Lahore'], ['3 Feb', 'Bank account', 'ABC Bank Gulberg'], ['20 Mar', 'Rent agreement', 'Property dealer'], ['18 Dec', 'Visa application', 'Embassy file']],
    private_title: 'Nothing leaves your phone',
    private_text: 'No upload, no account, no CNIC number. After the first visit it works without internet.',
    cta_title: 'Stamp your next copy before you hand it over.',
    signoff: 'How did Mohar feel? Tell a friend who is about to hand over a photocopy.',
    appName: 'Mohar',
    tagline: 'Before you hand over papers: name right, copy safe.',
    nav_home: 'Home', nav_namecheck: 'Name Check', nav_mohar: 'Stamp', nav_diary: 'Diary', nav_landing: 'About',
    offline_ok: 'Works offline ✓', offline_now: 'Offline — still works ✓',
    lang_toggle: 'Language',

    // Landing
    hero_title: 'Who has a copy of your CNIC today?',
    hero_sub: 'Before you hand over papers: name right, copy safe. Everything stays on your phone, nothing is uploaded.',
    start: 'Start', try_sample: 'Try a sample',
    before: 'Before', after: 'After', slider_label: 'Drag to compare plain and stamped copy',
    problem_title: 'What is the problem?',
    problem1: 'NADRA has advised against needless photocopies of CNICs because of identity-theft risk.',
    problem2: 'SIMs have been issued on people’s IDs without their consent.',
    problem3: 'The French government offers a watermark tool like this; Pakistan had none.',
    source: 'Source',
    privacy_title: 'Our privacy promise',
    privacy_items: ['No upload — images never leave your phone', 'No account, no login', 'We never ask for your CNIC number', 'Works offline after first visit', 'Open source'],
    github: 'Code on GitHub',
    honest_title: 'Honestly',
    honest_text: 'Mohar makes fraud harder, not impossible. Some offices may not accept a watermarked copy — that’s why there is a Light mode. Name Check is not legal advice.',
    footer_built: 'Built in 72 hours for Banao Express.',

    // Home
    home_title: 'Where are you handing over papers?',
    home_sub: 'Pick one. We will prepare the right checks and stamp text.',
    app_visa: 'Visa', app_hec: 'HEC', app_job: 'Job', app_bank: 'Bank', app_sim: 'SIM', app_rent: 'Rent', app_other: 'Other',
    step1: 'Step 1', step1_title: 'Name Check', step1_desc: 'Is your name the same on every document? (optional)',
    step2: 'Step 2', step2_title: 'Stamp your copy', step2_desc: 'Put a purpose + date watermark on your ID photo.',
    skip: 'Skip', open: 'Open',
    home_pick_first: 'Choose an application above to begin.',

    // Name check
    nc_title: 'Name Check',
    nc_intro: 'Before visa, HEC or a job: is your name written the same on every document?',
    nc_doc_type: 'Document', nc_name: 'Name (as written)', nc_father: 'Father’s name (as written)',
    nc_add: 'Add document', nc_remove: 'Remove', nc_check: 'Check', nc_sample: 'Try a sample', nc_clear: 'Clear',
    nc_reference: 'Reference', nc_name_label: 'Name', nc_father_label: 'Father',
    nc_all_match: 'Matches the reference ✓',
    nc_verdict_green: 'Looks consistent.', nc_verdict_yellow: 'Small spelling differences — worth checking.',
    nc_verdict_orange: 'Clear differences — fix or ask before applying.', nc_verdict_red: 'Big mismatch — likely to cause problems.',
    nc_ask_title: 'Ask this before your application',
    nc_ask: [
      'If spellings differ, ask the office which document they treat as the main one.',
      'Ask if an affidavit or a “one and the same person” certificate is accepted.',
      'Keep the newest official document (usually CNIC/passport) as your reference spelling.',
      'Correcting a record can take weeks — start early.',
    ],
    nc_disclaimer: 'This is not legal advice, only a first check.',
    nc_nothing_saved: 'Nothing is saved; everything stays in this screen.',

    // Mohar
    mo_title: 'Stamp your copy',
    mo_front: 'Front', mo_back: 'Back',
    mo_pick: 'Take / choose photo', mo_sample: 'Try sample',
    mo_purpose: 'Purpose', mo_recipient: 'Given to (optional)', mo_recipient_ph: 'e.g. ABC Bank Gulberg', mo_date: 'Date',
    mo_strength: 'Strength', mo_strong: 'Strong', mo_light: 'Light',
    mo_download_jpg: 'Download JPG', mo_download_pdf: 'Download PDF (A4)',
    mo_privacy: 'Your photo never leaves this phone. Nothing is uploaded.',
    mo_empty: 'Add a photo of your ID card (or try the sample).',
    mo_crop_title: 'Drag the 4 corners onto the card edges',
    mo_crop_ok: 'Crop looks good', mo_crop_skip: 'Skip', mo_recrop: 'Re-crop', mo_remove: 'Remove',
    mo_processing: 'Processing…',
    mo_img_error: 'This picture could not be opened, try another one.',
    mo_saved_ios: 'File opened — press and hold the image (or use Share) and choose “Save Image”.',
    mo_saved: 'Saved to downloads and recorded in your Diary.',
    mo_weak: 'Watermark makes misuse harder, not impossible.',

    // Diary
    di_title: 'Copy Diary',
    di_sub: 'Who got a copy of your ID, when, and why. Stored only on this phone.',
    di_empty: 'No copies recorded yet.',
    di_delete: 'Delete', di_clear_all: 'Clear all', di_confirm: 'Delete all diary entries?',
    di_export: 'Export CSV', di_sides_front: 'front', di_sides_both: 'front + back',
    sim_title: 'SIM check',
    sim_text: 'Every 3 months, check how many SIMs are registered on your CNIC. PTA’s official service: SMS your CNIC number to 668, or visit cnic.sims.pk.',
    sim_sms: 'Open SMS app', sim_reminder: 'Set reminder',
    sim_note: 'Mohar never asks for or sends your CNIC number. You type it yourself in your SMS app.',
  },
  ur: {
    story_hero_kicker: 'Har us shakhs ke liye free app jo CNIC ki copy deta hai',
    story_hero: 'Tumhari CNIC ki copy aaj kis ke paas hai?',
    story_hero_sub: 'Ek photocopy ka safar dekhne ke liye scroll karo.',
    story_c1: 'Tumne ek copy maangi. Photostat wale ne paanch nikaal di, "zaroorat pare to".',
    story_c2: 'Ek bank ko, ek SIM wale ko, ek kiraye wale ko, ek naukri ke daftar ko. Baaqi kahan gayin, kisi ko yaad nahi.',
    story_c3: 'Phir ek din, tumhare naam par ek SIM jaari ho jati hai.',
    story_c4: 'Mohar ke saath, copy haath se nikalne se pehle us par likh do: kis kaam ke liye, aur kis tareekh ko.',
    story_c5: 'Ab copy khud batati hai ke yeh kis ke liye thi. Ghalat istemal mushkil ho jata hai. Namumkin nahi, magar mushkil.',
    story_dest: ['Photostat', 'Bank', 'SIM wala', 'Kiraya', 'Naukri'],
    story_sim: 'SIM jaari',
    story_progress: 'Kahani kahan tak pahunchi',
    mo_qr: 'QR lagao',
    mo_qr_help: 'Jo isay scan karega, usay dikhega ke copy kis kaam aur kis tareekh ke liye hai. Shuru mein band.',
    vf_kicker: 'Mohar copy check',
    vf_title: 'Yeh copy {date} ko sirf is kaam ke liye di gayi thi:',
    vf_to: 'Kis ko di:',
    vf_ask: 'Kisi aur kaam ke liye istemal na karein.',
    vf_note_title: 'Yeh khabardar karne ke liye hai, saboot nahi',
    vf_note: 'Yeh alfaaz QR ke andar se aaye hain — kisi server ne check nahi kiye, kuch save nahi hua. QR koi bhi bana sakta hai, is liye isay yaad-dihani samjhein, cryptographic saboot nahi.',
    vf_bad_title: 'Yeh QR parha nahi ja saka',
    vf_bad_text: 'Link adhoora hai ya Mohar ne nahi banaya. Jis ne copy di hai, us se poochein.',
    vf_what: 'Mohar kya hai?',
    th_title: 'Ek thappa, aur copy par nishaan',
    th_steps: [
      'Mohar apne stamp-pad par rakhi hai.',
      'Pehle siyahi. Maqsad aur tareekh rubber par pehle se hain.',
      'Ab copy ke upar lao.',
      'Thappa!',
      'Ho gaya. Yeh copy ab kehti hai: sirf HEC verification ke liye, 18-12-2026.',
    ],
    ex_title: 'Ek copy kya kya de deti hai',
    ex_c1: 'Photocopy sab kuch saath le jati hai: tumhara chehra, naam, walid ka naam, number.',
    ex_c2: 'Mohar sab ke upar ek nayi parat jorti hai: yeh copy kis kaam ke liye hai, aur kis tareekh ko di.',
    ex_layers: [
      ['Tasveer', 'Pehchanne ke liye kaafi'],
      ['Naam aur walid ka naam', 'Tumhare naam par form bharne ke liye'],
      ['Tareekh-e-paidaish', '"Security sawalon" ka jawab'],
      ['Shanakhti number', 'Isi se SIM aur account khulte hain'],
    ],
    ex_mohar: ['Mohar', 'Maqsad + tareekh, har hisse ke upar'],
    ba_title: 'Khud khench ke dekho',
    ba_text: 'Wohi card, wohi tasveer. Ek copy kahin bhi ja sakti hai; doosri batati hai ke yeh kahan ki hai.',
    ba_plain: 'Saada copy',
    ba_stamped: 'Mohar wali',
    acc_title: 'Har kaam ki apni mohar',
    acc_text: 'Chuno copy kis kaam ke liye hai. Mohar ka text aur aaj ki tareekh us par lag jati hai.',
    acc_hint: 'Kisi harf par tap karo',
    acc_go: 'Is kaam ki mohar lagao',
    acc_names: { visa: 'Visa', hec: 'HEC', job: 'Naukri', bank: 'Bank', rent: 'Kiraya' },
    name_title: 'Naam ek, spelling teen',
    name_text: 'Visa aur HEC ki files chhote farq par atak jati hain. Naam Check officer se pehle tumhare documents mila leta hai.',
    diary_title: 'Har copy ka register',
    diary_text: 'Har mohar wali copy jo download karte ho, yahan likhi jati hai: kab, kyun, kis ko. Sirf tumhare phone mein.',
    diary_rows: [['12 Jan', 'HEC verification', 'HEC Lahore'], ['3 Feb', 'Bank account', 'ABC Bank Gulberg'], ['20 Mar', 'Kiraya agreement', 'Property dealer'], ['18 Dec', 'Visa application', 'Embassy file']],
    private_title: 'Phone se bahar kuch nahi jata',
    private_text: 'Na upload, na account, na CNIC number. Pehli dafa ke baad internet ke baghair bhi chalti hai.',
    cta_title: 'Agli copy dene se pehle us par mohar lagao.',
    signoff: 'Mohar kaisi lagi? Us dost ko batao jo kal photocopy dene ja raha hai.',
    appName: 'Mohar',
    tagline: 'Kaghaz dene se pehle: naam pakka, copy mehfooz.',
    nav_home: 'Home', nav_namecheck: 'Naam Check', nav_mohar: 'Mohar', nav_diary: 'Diary', nav_landing: 'Taaruf',
    offline_ok: 'Offline mein bhi chalti hai ✓', offline_now: 'Offline ho — phir bhi chal rahi hai ✓',
    lang_toggle: 'Zaban',

    hero_title: 'Tumhari CNIC ki copy aaj kis ke paas hai?',
    hero_sub: 'Kaghaz dene se pehle: naam pakka, copy mehfooz. Sab kuch tumhare phone mein, koi upload nahi.',
    start: 'Shuru karo', try_sample: 'Sample try karo',
    before: 'Pehle', after: 'Baad', slider_label: 'Saada aur mohar wali copy mein farq dekhne ke liye khencho',
    problem_title: 'Masla kya hai',
    problem1: 'NADRA ne CNIC ki bila zaroorat photocopy se mana kiya hai (identity theft ka khatra).',
    problem2: 'Logon ki ID par unki marzi ke baghair SIMs jaari hui hain.',
    problem3: 'France ki hukoomat aisa watermark tool deti hai; Pakistan mein koi nahi tha.',
    source: 'Source',
    privacy_title: 'Privacy ka wada',
    privacy_items: ['Koi upload nahi — tasveer phone se bahar nahi jati', 'Koi account ya login nahi', 'CNIC number kabhi nahi maanga jata', 'Pehli dafa ke baad offline chalti hai', 'Open source'],
    github: 'GitHub par code',
    honest_title: 'Imaandari se',
    honest_text: 'Mohar fraud ko mushkil banati hai, namumkin nahi. Kuch idare watermark wali copy shayad na lein — is liye Halka mode hai. Naam Check qanooni mashwara nahi.',
    footer_built: 'Banao Express ke liye 72 ghante mein banaya gaya.',

    home_title: 'Kahan kaghaz de rahe ho?',
    home_sub: 'Ek chuno. Hum sahi check aur mohar ka text tayyar kar denge.',
    app_visa: 'Visa', app_hec: 'HEC', app_job: 'Naukri', app_bank: 'Bank', app_sim: 'SIM', app_rent: 'Kiraya', app_other: 'Doosra',
    step1: 'Qadam 1', step1_title: 'Naam Check', step1_desc: 'Kya har document par naam ek jaisa hai? (zaroori nahi)',
    step2: 'Qadam 2', step2_title: 'Mohar lagao', step2_desc: 'ID ki tasveer par maqsad + tareekh ki mohar lagao.',
    skip: 'Chhor do', open: 'Kholo',
    home_pick_first: 'Shuru karne ke liye upar se ek chuno.',

    nc_title: 'Naam Check',
    nc_intro: 'Visa, HEC ya naukri se pehle dekho: kya har document par tumhara naam ek jaisa hai?',
    nc_doc_type: 'Document', nc_name: 'Naam (jaisa likha hai)', nc_father: 'Walid ka naam (jaisa likha hai)',
    nc_add: 'Document add karo', nc_remove: 'Hatao', nc_check: 'Check karo', nc_sample: 'Sample try karo', nc_clear: 'Saaf karo',
    nc_reference: 'Buniyad', nc_name_label: 'Naam', nc_father_label: 'Walid',
    nc_all_match: 'Buniyad se milta hai ✓',
    nc_verdict_green: 'Sab theek lag raha hai.', nc_verdict_yellow: 'Spelling ke chhote farq — ek dafa check kar lo.',
    nc_verdict_orange: 'Wazeh farq hai — apply se pehle theek karwao ya poochho.', nc_verdict_red: 'Bara farq — masla ho sakta hai.',
    nc_ask_title: 'Is application se pehle yeh poochh lena',
    nc_ask: [
      'Spelling ka farq ho to idare se poochho ke kaunsa document maana jayega.',
      'Poochho ke kya affidavit ya "one and the same person" certificate chalega.',
      'Sab se naya sarkari document (aksar CNIC/passport) wali spelling ko buniyad rakho.',
      'Record theek karwane mein hafte lag sakte hain — jaldi shuru karo.',
    ],
    nc_disclaimer: 'Yeh qanooni mashwara nahi, sirf pehla check hai.',
    nc_nothing_saved: 'Kuch save nahi hota; sab isi screen tak hai.',

    mo_title: 'Mohar lagao',
    mo_front: 'Saamne', mo_back: 'Peeche',
    mo_pick: 'Tasveer lo / chuno', mo_sample: 'Sample try karo',
    mo_purpose: 'Maqsad', mo_recipient: 'Kis ko de rahe ho (zaroori nahi)', mo_recipient_ph: 'maslan ABC Bank Gulberg', mo_date: 'Tareekh',
    mo_strength: 'Taqat', mo_strong: 'Strong', mo_light: 'Halka',
    mo_download_jpg: 'JPG download', mo_download_pdf: 'PDF (A4) download',
    mo_privacy: 'Aap ki tasveer is phone se bahar nahi jati. Kuch upload nahi hota.',
    mo_empty: 'Apni ID card ki tasveer lagao (ya sample try karo).',
    mo_crop_title: '4 kone card ke kinaron par le jao',
    mo_crop_ok: 'Crop theek hai', mo_crop_skip: 'Skip', mo_recrop: 'Dobara crop', mo_remove: 'Hatao',
    mo_processing: 'Kaam ho raha hai…',
    mo_img_error: 'Yeh tasveer khul nahi saki, doosri try karo.',
    mo_saved_ios: 'File khul gayi — tasveer ko daba kar rakho (ya Share) aur "Save Image" chuno.',
    mo_saved: 'Download ho gaya aur Diary mein likh diya gaya.',
    mo_weak: 'Mohar ghalat istemal ko mushkil banati hai, namumkin nahi.',

    di_title: 'Copy Diary',
    di_sub: 'Kis ko, kab aur kyun copy di. Sirf isi phone mein mehfooz.',
    di_empty: 'Abhi tak koi copy record nahi hui.',
    di_delete: 'Mitao', di_clear_all: 'Sab mita do', di_confirm: 'Diary ki saari entries mita dein?',
    di_export: 'CSV export karo', di_sides_front: 'saamne', di_sides_both: 'saamne + peeche',
    sim_title: 'SIM check',
    sim_text: 'Har 3 mahine baad check karo ke tumhari CNIC par kitni SIMs hain. PTA ki official service: apna CNIC number 668 par SMS karo, ya cnic.sims.pk.',
    sim_sms: 'SMS app kholo', sim_reminder: 'Reminder lagao',
    sim_note: 'Mohar tumhara CNIC number na maangti hai na bhejti hai. Number tum khud SMS app mein likhoge.',
  },
}

const LANG_KEY = 'mohar.lang'
const I18nContext = createContext(null)

function initialLang() {
  try {
    const v = localStorage.getItem(LANG_KEY)
    if (v === 'en' || v === 'ur') return v
  } catch {
    /* ignore */
  }
  return 'ur'
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(initialLang)
  const setLang = useCallback((l) => {
    setLangState(l)
    try {
      localStorage.setItem(LANG_KEY, l)
    } catch {
      /* ignore */
    }
  }, [])
  const t = useCallback((key) => dict[lang][key] ?? dict.en[key] ?? key, [lang])
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t])
  return createElement(I18nContext.Provider, { value }, children)
}

export function useI18n() {
  return useContext(I18nContext)
}
