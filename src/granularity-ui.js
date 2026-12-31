import {screen} from './granularity.js'
import counts from '../cases/counts.json'
export function setupCounts(){
 const $=k=>document.getElementById('g'+k)
 const output=$('Result')
 let example=null
 const clear=()=>{output.replaceChildren();$('Save').hidden=true;$('Save').onclick=null;example=null}
 const say=(text,tag='p')=>{const e=document.createElement(tag);e.textContent=text;output.append(e)}
 function run(){
  const source=example;clear();example=source
  const data={n:$('N').value,mean:$('Mean').value,items:$('K').value,sd:$('SD').value,binary:$('Binary').selectedIndex===1,bounded:$('Binary').selectedIndex===2,lower:$('Low').value,upper:$('High').value,population:!!$('Pop').selectedIndex}
  try{
   const r=screen(data)
   const message={budget:'Search limit reached. This pair is unresolved.',mean:'No whole total fits this mean.',sd:'The SD fails the arithmetic check.',boundary:'Only a rounding boundary fits.',compatible:r.exact?'A distribution fits both numbers.':'Passed the arithmetic checks.',limit:'Too many possible totals to check the SD.'}[r.status]
   say(message,'h3')
   if(r.status==='mean'){
    if(data.binary&&+data.mean>1)say('The mean of binary items cannot exceed 1.')
    else if(data.bounded&&(+data.mean<+data.lower||+data.mean>+data.upper))say('The mean lies outside the chosen score range.')
    else say('The nearby totals are '+r.last+' and '+r.first+'. Dividing each by '+(+data.n*+data.items)+' gives about '+[r.last,r.first].map(x=>(Number(x)/(+data.n*+data.items)).toFixed(7)).join(' and ')+'.')
   }else{
    say('Whole totals allowed by the mean · '+(r.first===r.last?r.first:r.first+' to '+r.last))
    const hit=r.interior||r.examples[0]
    if(hit?.witness)say('One possible distribution of person totals · '+Object.entries(hit.witness.frequencies).map(([score,count])=>count+' × '+score).join(' plus ')+'. Illustrative only.')
    if(hit?.firstQ&&!hit.witness)say('For total '+hit.T+', candidate sum of squares · '+(hit.firstQ===hit.lastQ?hit.firstQ:hit.firstQ+' to '+hit.lastQ+' in steps of two'))
    if(r.status==='boundary')say('Check the tie-breaking rule and intermediate rounding.')
   }
   if(source)say(source==='INSPECT-SR'?'INSPECT-SR · Section 4.8, example 1':source+' · Sasso et al., p. 7')
   say('Check the measurement scale, missing responses and rounding before drawing conclusions.')
   $('Save').hidden=false
   $('Save').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify({data,result:r,message,source:source==='INSPECT-SR'?{url:'https://inspect-sr.com/chapters/check_4_8.html'}:source?{row:source,doi:'10.1002/ece3.74546',page:7}:null,caution:'Necessary conditions only. Rounding ties included.'},null,2)],{type:'application/json'}))
    a.download='integer-check.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
   }
  }catch(e){say(e.message)}
 }
 function load([label,n,mean,sd]){
  $('N').value=n;$('Mean').value=mean;$('SD').value=sd;$('K').value='1'
  $('Binary').selectedIndex=$('Pop').selectedIndex=0
  $('Bounds').hidden=true
  example=label;run()
 }
 counts.forEach(([label,n,m,s],i)=>$('Example').add(new Option(label+' · '+n+' · '+m+' ± '+s,i)))
 for(const id of ['N','K','Mean','SD','Pop','Low','High'])$(id).oninput=clear
 $('Binary').oninput=()=>{clear();$('Bounds').hidden=$('Binary').selectedIndex!==2}
 $('Inspect').onclick=()=>{
  load([null,30,'9.93','0.18'])
  $('Binary').selectedIndex=2;$('Bounds').hidden=false
  $('Low').value='0';$('High').value='10';example='INSPECT-SR';run()
 }
 $('Run').onclick=run
 $('Reset').onclick=()=>load([null,28,'5.22',''])
 $('Use').onclick=()=>{load(counts[+$('Example').value]);$('Result').scrollIntoView({block:'center'})}
 run()
}
