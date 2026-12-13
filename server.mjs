import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('.',import.meta.url))
const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.md':'text/plain'}
http.createServer(async (req,res)=>{
 const url=new URL(req.url,'http://localhost')
 const path=resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname))
 try{
  if(!path.startsWith(root)||!types[extname(path)])throw Error()
  const data=await readFile(path)
  res.writeHead(200,{'Content-Type':types[extname(path)]+'; charset=utf-8','Cache-Control':'no-cache'}).end(data)
 }catch{res.writeHead(404).end()}
}).listen(4387,'127.0.0.1',()=>console.log('http://127.0.0.1:4387/'))