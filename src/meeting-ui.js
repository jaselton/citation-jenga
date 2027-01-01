import {meeting} from './meeting.js'
export function setupMeeting(getContext){
 const $=id=>document.getElementById(id)
 const dialog=$('meetingDialog'),letter=$('letter'),brief=$('brief'),page=$('briefPage'),message=$('draftStatus')
 const say=s=>message.textContent=s
 const reset=()=>{
  dialog.close()
  letter.value=brief.value=$('briefBody').textContent=''
  $('recipient').selectedIndex=0
  say('')
 }
 $('meeting').onclick=()=>{
  const draft=meeting(getContext())
  letter.value=draft.letter
  brief.value=draft.summary
  dialog.showModal()
  dialog.scrollTop=0
 }
 $('recipient').onchange=e=>{
  const next=letter.value.replace(/^Dear (Dean|Provost) /m,'Dear '+e.target.value+' ')
  if(next===letter.value)say('Check your edited greeting.')
  else {letter.value=next;say('Greeting updated.')}
 }
 $('doneMeeting').onclick=reset
 dialog.oncancel=reset
 dialog.oninput=()=>say('')
 for(const [id,field] of [['copyLetter',letter],['copyBrief',brief]]){
  $(id).onclick=async()=>{
   if(!field.value.trim())return say('Add text before copying.')
   try{await navigator.clipboard.writeText(field.value);say(field===letter?'Request copied.':'Summary copied.')}
   catch{field.focus();field.select();say('Text selected. Use your device’s Copy command.')}
  }
 }
 $('printBrief').onclick=()=>{
  if(!brief.value.trim())return say('Add a summary before printing.')
  const body=$('briefBody')
  body.replaceChildren()
  const lines=brief.value.split('\n')
  for(const [i,line] of lines.entries()){
   if(i)body.append('\n')
   if(!i||/^(What the report shows|Question for discussion|Sources to check|(?:Citation to check|For review|Coverage limit|Check performed) · .*)$/.test(line)){
    const heading=document.createElement('strong')
    heading.textContent=line
    body.append(heading)
   }else body.append(line)
  }
  page.classList.add('measure')
  let size=12
  for(;size>=10;size-=.5){
   page.style.fontSize=size+'pt'
   if(page.scrollHeight<=page.clientHeight)break
  }
  page.classList.remove('measure')
  if(size<10){
   $('briefBody').textContent=''
   say('Please shorten the summary to fit one page. Nothing was printed.')
   return
  }
  document.body.classList.add('printingBrief')
  try{window.print()}finally{
   document.body.classList.remove('printingBrief')
   $('briefBody').textContent=''
  }
 }
 return reset
}
