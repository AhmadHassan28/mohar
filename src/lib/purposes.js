// The "applications" a user hands their ID copy for, with watermark text and
// the documents Naam Check should start with.
export const APPLICATIONS = [
  { key: 'visa', ur: 'Sirf visa application ke liye', en: 'Only for visa application', docs: ['CNIC', 'Passport'] },
  { key: 'hec', ur: 'Sirf HEC verification ke liye', en: 'Only for HEC verification', docs: ['CNIC', 'Matric', 'Inter', 'Degree'] },
  { key: 'job', ur: 'Sirf naukri ki application ke liye', en: 'Only for job application', docs: ['CNIC', 'Matric', 'Degree', 'Employer'] },
  { key: 'bank', ur: 'Sirf bank account ke liye', en: 'Only for bank account', docs: ['CNIC'] },
  { key: 'sim', ur: 'Sirf SIM registration ke liye', en: 'Only for SIM registration', docs: ['CNIC'] },
  { key: 'rent', ur: 'Sirf kiraya agreement ke liye', en: 'Only for rent agreement', docs: ['CNIC'] },
  { key: 'other', ur: 'Sirf is kaam ke liye', en: 'Only for this purpose', docs: ['CNIC', 'Passport', 'Matric', 'Degree'] },
]

export const DEFAULT_DOCS = ['CNIC', 'Passport', 'Matric', 'Degree']

export function getApplication(key) {
  return APPLICATIONS.find((a) => a.key === key) || null
}

export function purposeText(key, lang) {
  const a = getApplication(key)
  if (!a) return ''
  return lang === 'en' ? a.en : a.ur
}
