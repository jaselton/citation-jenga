// Necessary conditions for nonnegative raw counts or averages of k integer items.
// T = sum of item totals, Q = sum of squared person totals. Compare scaled
// integers exactly, including half-unit boundaries under either tie direction.
const min=(a,b)=>a<b?a:b
const max=(a,b)=>a>b?a:b
const ceil=(a,b)=>(a+b-1n)/b
const sq=x=>x*x
function decimal(raw){
 const s=String(raw).trim()
 if(!/^\d{1,9}(?:\.\d{1,6})?$/.test(s))throw Error('Enter a nonnegative decimal with up to six decimal places. Keep trailing zeros.')
 const d=10n**BigInt((s.split('.')[1]||'').length)
 const a=BigInt(s.replace('.',''))
 return [max(0n,2n*a-1n),2n*a+1n,2n*d]
}
function size(raw,cap){
 const s=String(raw).trim()
 if(!/^\d{1,7}$/.test(s)||+s<1||+s>cap)throw Error('Enter a whole number between 1 and '+cap+'.')
 return BigInt(s)
}
function bounds(options,k){
 if(options.binary)return [0n,k]
 if(!options.bounded)return [0n,null]
 const {lower,upper}=options
 if(![lower,upper].every(x=>/^\d{1,4}$/.test(String(x).trim()))||+upper<=+lower)throw Error('Choose whole item limits from 0 to 9999, with the maximum above the minimum.')
 return [BigInt(lower)*k,BigInt(upper)*k]
}
function maxSquares(n,sum,low,high){
 if(high===null)return sum*sum
 if(low===high)return n*sq(low)
 const extra=sum-n*low,width=high-low
 return n*sq(low)+2n*low*extra+extra/width*sq(width)+sq(extra%width)
}
// Exact existence on small bounded scales. Only sorted totals are needed.
// A resource limit always returns unresolved, never an arithmetic mismatch.
function search(n,sum,q,low,high,budget){
 if(--budget.left<0)throw budget
 if(n===0n)return sum===0n&&q===0n?[]:null
 if(sum<n*low||sum>n*high)return null
 const a=sum/n,r=sum%n
 const floor=(n-r)*sq(a)+r*sq(a+1n)
 if(q<floor||q>maxSquares(n,sum,low,high))return null
 if(q===floor)return [...Array(Number(n-r)).fill(Number(a)),...Array(Number(r)).fill(Number(a+1n))]
 for(let x=max(low,sum-high*(n-1n));x<=a;x++){
  const tail=search(n-1n,sum-x,q-x*x,x,high,budget)
  if(tail)return [Number(x),...tail]
 }
 return null
}
export function screen(options){
 const {n,mean,sd='',items='1',population=false}=options
 const N=size(n,100000),k=size(items,1000)
 const [lo,hi,d]=decimal(mean)
 const hasSD=String(sd).trim()!==''
 if(hasSD&&N===1n&&!population)throw Error('A sample SD needs at least two observations.')
 const [low,high]=bounds(options,k)
 const first=max(N*low,ceil(lo*N*k,d)),last=min(hi*N*k/d,high===null?hi*N*k/d:N*high)
 const exact=hasSD&&high!==null&&N<=120n&&high-low<=120n
 const budget={left:120000}
 const totals=last-first+1n
 const output={exact,first:String(first),last:String(last),totals:String(max(0n,totals)),examples:[],boundary:false}
 if(totals<=0n)return {...output,status:'mean'}
 if(hasSD&&totals>5000n)return {...output,status:'limit'}
 const [s,t,v]=hasSD?decimal(sd):[0n,0n,1n]
 const g=N*(population?N:N-1n)*sq(k)
 let found=false
 for(let T=first;T<=last;T++){
  let edge=T*d===hi*N*k||(lo>0n&&T*d===lo*N*k)
  const example={T:String(T)}
  if(hasSD){
   const floor=T/N,r=T%N
   const minQ=(N-r)*sq(floor)+r*sq(floor+1n)
   const maxQ=maxSquares(N,T,low,high)
   const bottom=sq(T*v)+g*sq(s),top=sq(T*v)+g*sq(t),den=N*sq(v)
   let Q=max(minQ,ceil(bottom,den)),end=min(maxQ,top/den)
   Q+=(T-Q)&1n
   end-=(T-end)&1n
   if(Q>end)continue
   const innerLow=Q+((s>0n&&Q*den===bottom)?2n:0n)
   const innerHigh=end-(end*den===top?2n:0n)
   if(innerLow>innerHigh)edge=true
   example.firstQ=String(Q);example.lastQ=String(end)
   if(exact){
    const attempt=(l,h)=>{
     for(let q=l;q<=h;q+=2n){
      const values=search(N,T,q,low,high,budget)
      if(values){
       example.witness={Q:String(q),frequencies:{}}
       for(const x of values)example.witness.frequencies[x]=(example.witness.frequencies[x]||0)+1
       return true
      }
     }
     return false
    }
    try{
     if(!attempt(innerLow,innerHigh)){
      if(!attempt(Q,innerLow-2n)&&!attempt(innerHigh+2n,end))continue
      edge=true
     }
    }catch(e){if(e===budget)return {...output,status:'budget'};throw e}
   }
  }
  if(output.examples.length<5)output.examples.push({...example,edge})
  found=true
  if(!edge){
   output.interior=example
   return {...output,status:'compatible'}
  }
 }
 return {...output,status:found?'boundary':'sd',boundary:found}
}
