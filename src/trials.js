import {flow} from './flow.js'
export function trialID(value){
 const m=String(value??'').trim().toUpperCase().match(/^NCT[0-9]{8}$/)
 if(!m)throw Error('Enter an NCT identifier with eight digits.')
 return m[0]
}
const arr=value=>Array.isArray(value)?value:[]
const text=v=>typeof v==='string'?v.trim():''
export function study(id,raw,checked){
 const p=raw?.protocolSection,i=p?.identificationModule,s=p?.statusModule,d=p?.designModule
 if(!i||trialID(id)!==i.nctId||!i.briefTitle||!s?.overallStatus)throw Error('Incomplete registry response or mismatched trial ID.')
 const dates=[]
 for(const [label,key] of [['Submitted','studyFirstSubmitDate'],['Passed initial quality checks','studyFirstSubmitQcDate'],['Posted','studyFirstPostDateStruct'],['Started','startDateStruct'],['Primary completion','primaryCompletionDateStruct'],['Completed','completionDateStruct'],['First results posted','resultsFirstPostDateStruct'],['Record updated','lastUpdatePostDateStruct']]){
  const entry=s[key]
  if(entry)dates.push({label,date:text(entry.date||entry),type:text(entry.type)})
 }
 const outcomes=[]
 for(const [tier,key] of [['PRIMARY','primaryOutcomes'],['SECONDARY','secondaryOutcomes'],['OTHER','otherOutcomes']]){
   for(const row of arr(p.outcomesModule?.[key]))outcomes.push({tier,title:text(row.measure),time:text(row.timeFrame)})
 }
 const results=arr(raw.resultsSection?.outcomeMeasuresModule?.outcomeMeasures).map(r=>{
  const labels=new Map(arr(r.groups).map(g=>[g.id,g.title]))
  const counts=arr(r.denoms).flatMap(d=>arr(d.counts).map(c=>({label:text(labels.get(c.groupId))||text(c.groupId),value:text(c.value),units:text(d.units)})))
  return {tier:text(r.type),title:text(r.title),time:text(r.timeFrame),counts,status:text(r.reportingStatus),population:text(r.populationDescription)}
 })
 const references=arr(p.referencesModule?.references).filter(x=>/^\d{1,9}$/.test(x.pmid)).map(x=>({pmid:x.pmid,type:text(x.type)}))
 return {flow:flow(raw.resultsSection?.participantFlowModule),id:i.nctId,title:i.briefTitle,checked,status:s.overallStatus,lastKnown:s.lastKnownStatus||'',verified:s.statusVerifiedDate||'',
  sponsor:text(p.sponsorCollaboratorsModule?.leadSponsor?.name),collaborators:arr(p.sponsorCollaboratorsModule?.collaborators).map(x=>text(x.name)),
  design:[...arr(d?.phases),d?.designInfo?.allocation,d?.designInfo?.interventionModel,d?.designInfo?.maskingInfo?.masking].filter(Boolean),
  enrollment:d?.enrollmentInfo?.count??null,enrollmentType:text(d?.enrollmentInfo?.type),dates,
  interventions:arr(p.armsInterventionsModule?.interventions).map(x=>text(x.name)),
  hasResults:typeof raw.hasResults==='boolean'?raw.hasResults:null,results,outcomes,references}
}
export async function fetchTrial(id,signal){
 const name=trialID(id)
 const response=await fetch('https://clinicaltrials.gov/api/v2/studies/'+name,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
 if(!response.ok)throw Error('Registry lookup unavailable for '+name)
 return study(name,await response.json(),new Date().toISOString().slice(0,10))
}
export function trialLinks(studies){
 const refs=new Map()
 for(const s of studies)for(const r of s.references){
  if(!refs.has(r.pmid))refs.set(r.pmid,[])
  const rows=refs.get(r.pmid)
  if(!rows.some(x=>x.id===s.id&&x.type===r.type))rows.push({id:s.id,type:r.type})
 }
 return [...refs].map(([pmid,rows])=>({pmid,rows,shared:new Set(rows.map(x=>x.id)).size>1})).sort((a,b)=>Number(b.shared)-Number(a.shared))
}
