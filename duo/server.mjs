import {githubLink,projectFooter} from '../docs/footer.mjs'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {launcher,apps} from '../docs/home.mjs'
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8'}
const local=new Set(['index.html','duo.css','duo.js','hinge.js','LICENSE-duo.txt'])
const assets=new Set(['palmOS.css','controls.js','github.js','footer.css','device.svg',...apps.flatMap(([,id])=>[id+'.svg',id+'-mono.svg'])])
createServer(async(req,res)=>{
  try {
    const file=req.url.split('?')[0].slice(1)||'index.html'
    if(!local.has(file)&&!assets.has(file))throw Error()
    let data=await readFile(new URL((local.has(file)?'./':'../_site/')+file,import.meta.url),'utf8')
    if(file==='index.html')data=data.replace('<!--githubLink-->',githubLink).replaceAll('<!--palm-->',launcher()).replace('<!--projectFooter-->',projectFooter('duo'))
    res.writeHead(200,{'Content-Type':types[extname(file)],'Cache-Control':'no-store'})
    res.end(data)
  } catch {res.writeHead(404);res.end('Not found')}
}).listen(4186,'127.0.0.1',()=>console.log('Duo is ready at http://localhost:4186/'))
