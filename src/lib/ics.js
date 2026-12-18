// Calendar reminder (.ics) — generated locally, nothing is sent anywhere.

function pad(n) {
  return String(n).padStart(2, '0')
}
function ymd(d) {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`
}
function stamp(d) {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

/** A recurring all-day event every 3 months, starting one week from `from`. */
export function buildSimReminderIcs(from = new Date()) {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 7)
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1)
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mohar//SIM check//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:mohar-sim-${ymd(start)}@mohar.app`,
    `DTSTAMP:${stamp(from)}`,
    `DTSTART;VALUE=DATE:${ymd(start)}`,
    `DTEND;VALUE=DATE:${ymd(end)}`,
    'RRULE:FREQ=MONTHLY;INTERVAL=3',
    'SUMMARY:SIM check: 668',
    'DESCRIPTION:Apni CNIC par registered SIMs check karo: 668 par SMS ya cnic.sims.pk (PTA).',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:SIM check: 668',
    'TRIGGER:PT9H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}
