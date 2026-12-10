import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {pathToFileURL} from 'node:url'
export const server=http.createServer(async(req,res)=>{
  const name=req.url.split('?')[0].split('/').pop()||'index.html'
  try{
    if(!/^[\w.-]+$/.test(name))throw Error()
    const data=await readFile('_site/'+name)
    res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'})[extname(name)]||'text/plain')
    res.end(data)
  }catch{res.writeHead(404);res.end()}
})
if(import.meta.url===pathToFileURL(process.argv[1]).href)server.listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'))
