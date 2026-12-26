import {Landmark,Gift,KeyRound,Link,Clock,LockKeyhole,ScanLine,Languages,MessageSquareText} from 'lucide-react'
const types={bank:Landmark,prize:Gift,otp:KeyRound,secret:KeyRound,link:Link,urgency:Clock,language:Languages,privacy:LockKeyhole,method:ScanLine,message:MessageSquareText}
export default function Token({kind}){
  const Icon=types[kind]
  return <span aria-hidden="true" className={'token token-'+kind}><Icon size={20} strokeWidth={2.3}/></span>
}
