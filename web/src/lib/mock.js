// Illustrative UI fixtures, never a fraud assessment.
export const examples = {
  bank:{
    en:'Dear customer, your bank account will be blocked today. Verify your details immediately at https://secure-bank.example/verify',
    rur:'Aap ka bank account aaj block ho jayega. Foran tasdeeq karein https://secure-bank.example/verify',
    ur:'آپ کا بینک اکاؤنٹ آج بلاک ہو جائے گا۔ فوری تصدیق کریں https://secure-bank.example/verify'
  },
  prize:{
    en:'🎉 Congratulations! You won a prize of Rs 50,000. Send your OTP to claim your reward.',
    rur:'🎉 Mubarak ho! Aap ne Rs 50,000 ka inaam jeeta hai. Apna OTP bhejein.',
    ur:'🎉 مبارک ہو! آپ نے پچاس ہزار روپے کا انعام جیتا ہے۔ اپنا کوڈ بھیجیں۔'
  },
  otp:{
    en:'Your OTP is 482193. It expires in 5 minutes. Never share this code with anyone.',
    rur:'Aap ka OTP 482193 hai. Yeh 5 minute tak valid hai. Code kisi ko na dein.',
    ur:'آپ کا تصدیقی کوڈ 482193 ہے۔ یہ پانچ منٹ تک کارآمد ہے۔ کوڈ کسی کو نہ دیں۔'
  }
}
const samples=[
  ['link',/https?:\/\/[^\s]+|www\.[^\s]+/gi,.85],
  ['bank',/\bblock(?:ed)?\b|بلاک|اکاؤنٹ بند/gi,.6],
  ['prize',/\b(?:prize|won|inaam|lottery)\b|انعام|قرعہ اندازی/gi,.78],
  ['secret',/(?:send|tell|reply with) (?:your )?(?:otp|pin|code)|otp bhejein|کوڈ بھیجیں/gi,1],
  ['urgency',/\b(?:immediately|urgent|foran|act now)\b|فوری/gi,.45]
]
export function preview(text) {
  const highlights=[]
  for(const [code,pattern,weight] of samples) {
    for(const match of text.matchAll(pattern)){
      highlights.push({start:match.index,end:match.index+match[0].length,weight,code})
    }
  }
  highlights.sort((a,b)=>a.start-b.start||b.end-a.end)
  let cursor=0
  const spans=highlights.filter(({start,end})=>{
    if(start<cursor)return false
    cursor=end
    return true
  })
  const flags=[...new Set(spans.map(h=>h.code))]
  const scam=flags.includes('secret')||flags.length>1
  const safe=!flags.length && Object.values(examples.otp).includes(text)
  return {text,flags,highlights:spans,verdict:scam?'scam':safe?'safe':'suspicious',score:scam?94:safe?8:flags.length?62:50}
}
export const mockPredict = (text) => new Promise((r) => setTimeout(() => r(preview(text)), 450))
