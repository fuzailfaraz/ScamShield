// Fake responses so the whole UI works without the model. Same shape as the real API.
import { ApiError } from './errors'
import helplines from '../../config/helplines.json'

const F = {
  asks_otp: ['Asks for OTP, PIN or CNIC', 'OTP / PIN / CNIC maang raha hai', 'او ٹی پی، پن یا شناختی کارڈ مانگ رہا ہے'],
  has_link: ['Has a link', 'Is mein link hai', 'اس میں لنک ہے'],
  urgency: ['Creates urgency', 'Jaldi machwa raha hai', 'جلدی مچا رہا ہے'],
  prize_bait: ['Prize bait', 'Inaam ka laalach', 'انعام کا لالچ'],
  asks_money: ['Asks you to send money', 'Paise bhejne ko keh raha hai', 'پیسے بھیجنے کو کہہ رہا ہے'],
  pretends_authority: ['Names a bank or authority', 'Bank ya sarkari idaray ka naam', 'بینک یا سرکاری ادارے کا نام'],
  account_threat: ['Threatens to block you', 'Account band karne ki dhamki', 'اکاؤنٹ بند کرنے کی دھمکی'],
  job_bait: ['Easy job offer', 'Ghar bethe kamai ka jhansa', 'گھر بیٹھے کمائی کا جھانسہ'],
  parcel: ['Mentions a parcel', 'Parcel ki baat', 'پارسل کا ذکر'],
  wrong_transfer: ["'Sent by mistake' story", "'Ghalti se paise' wali kahani", 'غلطی سے پیسے جانے کی کہانی'],
}
const RULES = [
  ['asks_otp', /\b(otp|pin|cnic|password|cvv)\b/gi, .75],
  ['has_link', /(https?:\/\/\S+|\b\S+\.(?:xyz|top|ly|site|info)\b\S*)/gi, .35],
  ['urgency', /\b(urgent|jaldi|foran|abhi|immediately|warna|last chance)\b/gi, .2],
  ['prize_bait', /\b(inaam|inam|lottery|lucky draw|jeeta|jeeto|prize|jackpot|bisp|benazir|free recharge)\b/gi, .55],
  ['asks_money', /\b(fee|bhej(?:o|ein|do)?|jama|transfer|easypaisa|jazzcash|rupay|rs\.?\s?\d+)\b/gi, .4],
  ['account_threat', /(block|band|suspend)\w*/gi, .4],
  ['job_bait', /(ghar bethe|work from home|registration fee|online job)/gi, .5],
  ['parcel', /\b(parcel|courier|customs|delivery)\b/gi, .2],
  ['wrong_transfer', /(ghalti se|galti se|by mistake)/gi, .5],
]
const NEGATION = /(never share|do not share|kisi ko (?:na|mat)|na (?:batayein|dein)|mat (?:do|batao))/i
const ADV = {
  en: { bad: ['Do not click links or call numbers in the message.', 'Never share an OTP, PIN or CNIC.', `Report to PTA: send '<sender number> <message>' to ${helplines.pta_sms.short_code}.`, `Money lost? Call your bank and NCCIA on ${helplines.nccia.helpline}.`], ok: ['No strong warning signs found, but this is not a guarantee.', 'Never share your OTP or PIN.'] },
  rur: { bad: ['Link pe click ya number pe call mat karo.', 'OTP, PIN ya CNIC kisi ko mat do.', `PTA ko report karo: '<sender number> <message>' ${helplines.pta_sms.short_code} pe bhejo.`, `Paise chale gaye? Bank aur NCCIA ${helplines.nccia.helpline} pe call karo.`], ok: ['Koi bara red flag nahi mila, lekin ye guarantee nahi.', 'OTP phir bhi kisi ko mat do.'] },
  ur: { bad: ['لنک پر کلک یا نمبر پر کال نہ کریں۔', 'او ٹی پی، پن یا شناختی کارڈ کسی کو نہ دیں۔', `پی ٹی اے کو رپورٹ کریں: بھیجنے والے کا نمبر اور پیغام ${helplines.pta_sms.short_code} پر بھیجیں۔`, `رقم ضائع ہو گئی؟ بینک اور این سی سی آئی اے ${helplines.nccia.helpline} پر کال کریں۔`], ok: ['کوئی بڑی علامت نہیں ملی، یہ ضمانت نہیں۔', 'او ٹی پی کسی کو نہ دیں۔'] },
}
const TYPE = [['wrong_transfer', 'wrong_transfer'], ['parcel', 'parcel_fee'], ['job_bait', 'fake_job'], ['prize_bait', 'prize'], ['account_threat', 'account_block'], ['asks_otp', 'otp_theft']]

export async function mockPredict(text, lang = 'rur') {
  await new Promise((r) => setTimeout(r, 500))
  if (/^\s*(error|server)\s*$/i.test(text)) throw new ApiError('server') // lets you test the error state
  if (/^\s*(slow|timeout)\s*$/i.test(text)) throw new ApiError('timeout')
  const flags = {}
  const spans = []
  const negated = NEGATION.test(text)
  for (const [code, re, w] of RULES) {
    for (const m of text.matchAll(re)) {
      if (code === 'asks_otp' && negated) continue
      flags[code] = w
      spans.push({ start: m.index, end: m.index + m[0].length, weight: w })
    }
  }
  let keep = 1
  Object.values(flags).forEach((w) => (keep *= 1 - w))
  const score = Math.round((1 - keep) * 100)
  const verdict = score >= 70 ? 'scam' : score >= 35 ? 'suspicious' : 'safe'
  spans.sort((a, b) => a.start - b.start)
  const merged = []
  for (const s of spans) {
    const last = merged[merged.length - 1]
    if (last && s.start < last.end) { last.end = Math.max(last.end, s.end); last.weight = Math.max(last.weight, s.weight) } else merged.push({ ...s })
  }
  const bad = verdict !== 'safe'
  return {
    verdict, score,
    scam_type: bad ? (TYPE.find(([c]) => flags[c])?.[1] ?? 'other') : 'none',
    flags: bad ? Object.keys(flags).map((c) => ({ code: c, label_en: F[c][0], label_rur: F[c][1], label_ur: F[c][2] })) : [],
    highlights: bad ? merged : [],
    advice: ADV[lang][bad ? 'bad' : 'ok'],
  }
}
