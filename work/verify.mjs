import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {readdir} from 'node:fs/promises'
const source=new URL('../src/',import.meta.url)
const suite=['wings','koi','lilies','inlet','shop','studio','envelope','spring','shore','packing','daylight','hill','guide','schedule','gestures','picking','skim','soar','flight','quiet','loft','grotto','bridge','camp','meadow','watering','terrace','spray','fishing','validate','clearance','water','scope','stairs','stride','hiker','approach','market']
const verbose=process.argv.includes('--verbose')
async function check(label,args){
 const start=Date.now()
 return new Promise((accept,reject)=>{
  let data=''
  const job=spawn(process.execPath,args,{windowsHide:true})
  for(const stream of [job.stdout,job.stderr])stream.on('data',buf=>data+=buf.toString())
  job.on('error',reject)
  job.on('close',code=>{
   if(code)reject(Error(label+' failed\n'+data))
   else {
    if(verbose&&data)console.log(data)
    if(!args.includes('--check'))console.log('PASS',label,(Date.now()-start)+' ms')
    accept()
   }
  })
 })
}
let files=(await readdir(source)).filter(f=>f.endsWith('.js'))
for(const f of files)await check(f,['--check',fileURLToPath(new URL(f,source))])
for(let i=0;i<suite.length;i+=3){
 await Promise.all(suite.slice(i,i+3).map(label=>check(label,[fileURLToPath(new URL('./'+label+'.mjs',import.meta.url))])))
}
console.log('OK',files.length,'modules,',suite.length,'tests')
