import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const read=path=>readFileSync(path,'utf8')
const result=await build({entryPoints:['src/app.js'],bundle:true,minify:true,write:false})
const script=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const html=read('src/shell.html').replace('/*CODE*/',()=>script)
writeFileSync('index.html',html+'\n<!--'+read('node_modules/three/LICENSE')+'-->'+
  '\n<!-- Rapier 3D physics, Dimforge, Apache 2.0\n'+read('node_modules/@dimforge/rapier3d-compat/LICENSE')+'-->')

const lab=await build({entryPoints:['src/lab.js'],bundle:true,minify:true,write:false})
const inline=lab.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
writeFileSync('lab.html',read('src/lab.html').replace('/*LAB*/',()=>inline)+'\n<!-- Papa Parse\n'+read('node_modules/papaparse/LICENSE')+'-->\n<!-- jStat\n'+read('node_modules/jstat/LICENSE')+'-->')

const figures=await build({entryPoints:['src/figures.js'],bundle:true,minify:true,write:false})
const shared=read('src/lab.html').split('<style>')[1].split('</style>')[0]
writeFileSync('figures.html',read('src/figures.html').replace('/*SHARED*/',()=>shared)
 .replace('/*FIGURES*/',()=>figures.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))

import {network} from './network.mjs'
const explorer=await build({entryPoints:['src/network.js'],bundle:true,minify:true,write:false})
const code='const NETWORK_DATA='+JSON.stringify(network())+';'+explorer.outputFiles[0].text
writeFileSync('network.html',read('src/network.html').replace('/*SHARED*/',()=>shared)
 .replace('/*NETWORK*/',()=>code.replace(/<\/script/gi,'<\\/script')))

const versions=await build({entryPoints:['src/versions.js'],bundle:true,minify:true,write:false})
writeFileSync('versions.html',read('src/versions.html').replace('/*SHARED*/',()=>shared)
 .replace('/*VERSIONS*/',()=>versions.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))

const trials=await build({entryPoints:['src/trials-ui.js'],bundle:true,minify:true,write:false})
writeFileSync('trials.html',read('src/trials.html').replace('/*SHARED*/',()=>shared)
 .replace('/*TRIALS*/',()=>trials.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))

import {createHash} from 'node:crypto'
const plates=await build({entryPoints:['src/plates.js'],bundle:true,minify:true,write:false})
const sources={}
for(const row of JSON.parse(read('cases/plates.json')).files){
 const bytes=readFileSync('cases/plates/'+row.name)
 if(createHash('sha256').update(bytes).digest('hex')!==row.sha256)throw Error('Source file changed '+row.name)
 sources[row.name]='data:image/'+(row.name.endsWith('.png')?'png':'jpeg')+';base64,'+bytes.toString('base64')
}
writeFileSync('plates.html',read('src/plates.html').replace('/*SHARED*/',()=>shared)
 .replace('/*PLATES*/',()=>('const PLATES='+JSON.stringify(sources)+';'+plates.outputFiles[0].text).replace(/<\/script/gi,'<\\/script')))

const paths=await build({entryPoints:['src/paths.js'],bundle:true,minify:true,write:false})
writeFileSync('paths.html',read('src/paths.html').replace('/*SHARED*/',()=>shared)
 .replace('/*PATHS*/',()=>paths.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))

const identity=await build({entryPoints:['src/identity-ui.js'],bundle:true,minify:true,write:false})
writeFileSync('identity.html',read('src/identity.html').replace('/*SHARED*/',()=>shared)
 .replace('/*IDENTITY*/',()=>identity.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))

const timeline=await build({entryPoints:['src/timeline-ui.js'],bundle:true,minify:true,write:false})
writeFileSync('timeline.html',read('src/timeline.html').replace('/*SHARED*/',()=>shared)
 .replace('/*TIMELINE*/',()=>timeline.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))

const batch=await build({entryPoints:['src/batch-ui.js'],bundle:true,minify:true,write:false})
const packed=readFileSync('cases/notice-index.gz').toString('base64')
writeFileSync('batch.html',read('src/batch.html').replace('/*SHARED*/',()=>shared)
 .replace('/*BATCH*/',()=>('const PACKED='+JSON.stringify(packed)+';'+batch.outputFiles[0].text).replace(/<\/script/gi,'<\\/script')))

const zhao=await build({entryPoints:['src/zhao.js'],bundle:true,minify:true,write:false})
writeFileSync('zhao.html',read('src/zhao.html').replace('/*SHARED*/',()=>shared)
 .replace('/*ZHAO*/',()=>zhao.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))

const directory=await build({entryPoints:['src/tools.js'],bundle:true,minify:true,write:false})
writeFileSync('tools.html',read('src/tools.html').replace('/*TOOLS*/',()=>directory.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))

const reviewPage=await build({entryPoints:['src/review.js'],bundle:true,minify:true,write:false})
writeFileSync('review.html',read('src/review.html').replace('/*SHARED*/',()=>shared)
 .replace('/*REVIEW*/',()=>reviewPage.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))
const plots=await build({entryPoints:['src/plots.js'],bundle:true,minify:true,write:false})
const charts=[1,6].map(n=>readFileSync('cases/plots/g'+n+'.png').toString('base64'))
writeFileSync('plots.html',read('src/plots.html').replace('/*SHARED*/',()=>shared)
 .replace('/*PLOTS*/',()=>('const PLOTS='+JSON.stringify(charts)+';'+plots.outputFiles[0].text).replace(/<\/script/gi,'<\\/script')))
const branchesPage=await build({entryPoints:['src/branches.js'],bundle:true,minify:true,write:false})
writeFileSync('branches.html',read('src/branches.html').replace('/*SHARED*/',()=>shared)
 .replace('/*BRANCHES*/',()=>branchesPage.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))
const pairedPage=await build({entryPoints:['src/paired.js'],bundle:true,minify:true,write:false})
writeFileSync('paired.html',read('src/paired.html').replace('/*SHARED*/',()=>shared)
 .replace('/*PAIRED*/',()=>pairedPage.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))
const citationsPage=await build({entryPoints:['src/citations.js'],bundle:true,minify:true,write:false})
writeFileSync('citations.html',read('src/citations.html').replace('/*SHARED*/',()=>shared)
 .replace('/*CITATIONS*/',()=>citationsPage.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))
const deskPage=await build({entryPoints:['src/desk.js'],bundle:true,minify:true,write:false})
writeFileSync('desk.html',read('src/desk.html').replace('/*SHARED*/',()=>shared)
 .replace('/*DESK*/',()=>deskPage.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))
const survival=await build({entryPoints:['src/survival.js'],bundle:true,minify:true,write:false})
writeFileSync('survival.html',read('src/survival.html').replace('/*SHARED*/',()=>shared)
 .replace('/*SURVIVAL*/',()=>survival.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))+
 '\n<!--'+read('node_modules/three/LICENSE')+'-->\n<!-- Rapier 3D physics, Dimforge, Apache 2.0 -->')
const orchid=await build({entryPoints:['src/orchid.js'],bundle:true,minify:true,write:false})
writeFileSync('orchid.html',read('src/orchid.html').replace('/*SHARED*/',()=>shared)
 .replace('/*ORCHID*/',()=>orchid.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))
const remission=await build({entryPoints:['src/remission-ui.js'],bundle:true,minify:true,write:false})
writeFileSync('remission.html',read('src/remission.html').replace('/*SHARED*/',()=>shared)
 .replace('/*REMISSION*/',()=>remission.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))

const investigator=await build({entryPoints:['src/investigate-ui.js'],bundle:true,minify:true,format:'esm',write:false})
const unified='const PACKED='+JSON.stringify(packed)+',PDFWORKER='+JSON.stringify(read('node_modules/pdfjs-dist/build/pdf.worker.min.mjs'))+';'+investigator.outputFiles[0].text
writeFileSync('investigate.html',read('src/investigate.html').replace('/*REPORT*/',()=>unified.replace(/<\/script/gi,'<\\/script')))
