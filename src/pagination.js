import {checkTransition} from './page-index.js'
import {citations} from './live.js'
export function pagination(root,source,first,change){
 root.replaceChildren()
 root.hidden=!first?.pageInfo||first.pageInfo.pages<=1
 if(root.hidden)return
 const pages=new Map([[1,first]])
 const panel=document.createElement('div')
 panel.className='flex tight'
 const note=document.createElement('p');note.className='sub'
 note.textContent='The tower, passage checks and downloads cover the current page. Marked decisions remain in this tab while paging. Save notes and audits per page. Shared links open the first page of the live index.'
 const status=document.createElement('p');status.className='sub';status.setAttribute('role','status')
 let current=1
 function button(title,step){
   const b=document.createElement('button')
   b.textContent=title
   b.onclick=async()=>{
     const value=current+step
     next.disabled=prev.disabled=true
     status.textContent='Loading page '+value+'…'
     try{
       if(!pages.has(value)){
         const result=await citations(source,value,first.index)
         if(!panel.isConnected)return
         checkTransition(pages,result)
         pages.set(value,result)
       }
       if(!panel.isConnected)return
       current=value;change(pages.get(value))
       status.textContent=''
     }catch(e){
       status.textContent='Could not load this page. The current page is unchanged. '+e.message
     }finally{render()}
   }
   return b
 }
 const prev=button('Previous',-1),next=button('Next',1),text=document.createElement('span')
 function render(){
   const {pageInfo:p,index}=pages.get(current)
   text.textContent=current+' / '+p.pages
   prev.disabled=current===1
   next.disabled=current>=p.pages||index==='OpenAlex'&&current>=100
   if(current===100&&next.disabled&&p.pages>current)status.textContent='Reached the accessible OpenAlex page window. Later records are outside this view.'
 }
 panel.append(prev,text,next)
 root.append(panel,status,note);render()
}
