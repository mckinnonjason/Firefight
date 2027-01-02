import {careerKey,newCareer,readBackup,type Career} from './backup'

const active='firehouse.current'
const prefix=careerKey+':'
const previous='.previous'
export function slotKey(){
  const name=localStorage.getItem(active)
  return name?.startsWith(prefix)&&!name.endsWith(previous)?name:careerKey
}
export function createSlot(name:string,hard=false){
  const clean=name.trim()
  if(clean.toLowerCase()==='original career')throw Error('That name is reserved for your original save.')
  if(!clean)throw Error('Enter a career name.')
  const key=prefix+encodeURIComponent(clean)+':save'
  if(localStorage.getItem(key)!=null||localStorage.getItem(key+previous)!=null)throw Error('Choose another name. This career already exists.')
  const career=newCareer()
  career.run!.hard=hard
  const data=JSON.stringify(career)
  localStorage.setItem(key,data)
  localStorage.setItem(active,key)
  localStorage.setItem('firehouse.mode','career')
  return key
}
export function openSlot(key:string){
  const read=()=>localStorage.getItem(key)??null
  let last=read(),recovered=false
  let data:Career
  try{
    if(!last&&localStorage.getItem(key+previous))throw Error('Missing save')
    data=last?readBackup(last):newCareer()
  }catch{
    const copy=localStorage.getItem(key+previous)
    if(!copy)throw Error('No readable checkpoint')
    data=readBackup(copy)
    recovered=true
  }
  function write(value:Career){
    const json=JSON.stringify(value)
    readBackup(json)
    if(last!==read())throw Error('Career changed in another tab. Export your progress or reload.')
    if(json===last)return json
    if(!recovered)localStorage.setItem(key+previous,last||json)
    localStorage.setItem(key,json)
    last=json
    recovered=false
    return json
  }
  return {data,write,recovered}
}

type Picker=Window & {showSaveFilePicker?:(o:{suggestedName:string})=>Promise<FileSystemFileHandle>}
export function slotMenu(key:string,career:Career,restored:boolean,canSave:boolean){
  const select=document.querySelector<HTMLSelectElement>('#profiles')!
  const report=document.querySelector<HTMLElement>('#saveResult')!
  const dialog=document.querySelector<HTMLDialogElement>('#newCareer')!
  const name=document.querySelector<HTMLInputElement>('#careerName')!
  const status=document.querySelector<HTMLElement>('#saveWarning')!
  const warn=(message:string)=>{status.hidden=false;status.textContent=message}
  if(!canSave)warn('Storage unavailable or save unreadable. Export before leaving. Original save protected.')
  else if(restored)warn('Recovered your previous checkpoint.')
  const label=(k:string)=>k===careerKey?'Original career':decodeURIComponent(k.slice(prefix.length,-5))
  try{
    const names=new Set([careerKey,key])
    for(let i=0;i<localStorage.length;i++){
      const id=localStorage.key(i)
      if(id?.startsWith(prefix)&&id.endsWith(':save'))names.add(id)
    }
    for(const id of names)select.add(new Option(label(id),id,false,id===key))
    select.onchange=()=>{
      try{
        localStorage.setItem(active,select.value)
        localStorage.setItem('firehouse.mode','career')
        location.reload()
      }catch{warn('Could not switch careers. Check available browser storage.')}
    }
  }catch{select.disabled=true}
  document.querySelector<HTMLInputElement>('#newGame')!.onclick=()=>{
    name.value=''
    name.setCustomValidity('')
    dialog.showModal()
    name.focus()
  }
  name.oninput=()=>name.setCustomValidity('')
  dialog.querySelector('form')!.onsubmit=e=>{
    e.preventDefault()
    try{
      createSlot(name.value,dialog.querySelector<HTMLInputElement>('#hard')!.checked)
      location.reload()
    }catch(err){
      name.setCustomValidity(err instanceof Error?err.message:'Unable to save this career.')
      name.reportValidity()
    }
  }
  dialog.querySelector('button[type=button]')!.addEventListener('click',()=>dialog.close())
  const link=document.querySelector<HTMLInputElement>('#linkFile')!
  const picker=(window as Picker).showSaveFilePicker
  let file:FileSystemFileHandle|undefined,pending='',writing=false,expected:string|undefined
  async function mirror(json:string){
    if(!file)return
    pending=json
    if(writing)return
    writing=true
    try{
      while(file&&pending){
        const handle:FileSystemFileHandle=file
        const text=pending
        pending=''
        const source=await handle.getFile()
        if(expected!==undefined&&await source.text()!==expected)throw Error('File changed')
        const out=await handle.createWritable()
        await out.write(text)
        await out.close()
        expected=text
        report.textContent='Backed up to '+handle.name+' · '+new Date().toLocaleTimeString()
      }
    }catch{
      file=undefined
      link.disabled=false
      warn('File backup stopped. Check the file or choose a new one. Browser saves continue.')
    }finally{writing=false}
  }
  link.hidden=!picker
  link.onclick=async()=>{
    try{
      file=await picker!.call(window,{suggestedName:'Firefight-'+label(key)+'.json'})
      if((await file.getFile()).size>0){
        file=undefined
        report.textContent='Choose a new, empty file to keep older backups safe.'
        return
      }
      link.disabled=true
      expected=undefined
      await mirror(JSON.stringify(career))
    }catch(err){if((err as Error).name!=='AbortError')report.textContent='File backup unavailable. Use Export JSON.'}
  }
  return {warn,mirror}
}
