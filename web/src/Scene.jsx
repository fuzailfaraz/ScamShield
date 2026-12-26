import Falcon from './Falcon'
export default function Scene({page,t,action,scanning,hit,children}){
  return <div className="intro">
    <Falcon {...{page,t,action,scanning,hit}}/>
    <div className="introText">{children}</div>
  </div>
}
