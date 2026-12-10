import {readFileSync as read,writeFileSync as write,copyFileSync as copy} from 'node:fs'

// The optional icon bundle stays separate from the core stylesheet and Pages.
export function buildIcons(){
  const variants=JSON.parse(read('icons/manifest.json','utf8'))
  const styles=read('icons/palmOS.icons.css','utf8')
  const symbols=[], images=new Map()
  for(const {id,width,height} of variants){
    if(!/^[a-z0-9-]+$/.test(id)||images.has(id))throw Error('Invalid icon ID '+id)
    const svg=read('icons/svg/'+id+'.svg','utf8')
    const paths=svg.slice(svg.indexOf('>')+1,svg.lastIndexOf('</svg>'))
    if(!/^(<path fill="#[0-9a-f]{6}" d="[MhZv0-9 -]+"\/>)*$/.test(paths))throw Error('Unexpected SVG content '+id)
    symbols.push(`<symbol id="palm-${id}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">${paths}</symbol>`)
    images.set(id,Buffer.from(svg).toString('base64'))
  }
  const css=styles.replace(/url\("svg\/([a-z0-9-]+)\.svg"\)/g,(_,id)=>{
    if(!images.has(id))throw Error('Missing icon '+id)
    return 'url("data:image/svg+xml;base64,'+images.get(id)+'")'
  })
  write('dist/palmOS.icons.css',css)
  write('dist/palmOS.icons.svg','<svg xmlns="http://www.w3.org/2000/svg">'+symbols.join('\n')+'</svg>\n')
  copy('icons/NOTICE.txt','dist/NOTICE.txt')
}
