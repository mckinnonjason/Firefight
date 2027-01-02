import {createServer} from 'vite'
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}})
try{
  const {simulate}=await server.ssrLoadModule('/src/meta/pace.ts')
  const {events,finish,gap,tier,limit}=simulate()
  console.table(events)
  console.log({finish,gap,tier})
  if(gap>limit||tier!==9)process.exitCode=1
}finally{await server.close()}
