import {pickups} from '../data/district'
const paths=[
  'M6 26h11l5-9 9-2V6l-13 3-6 6H6z M10 15v11 M22 9v8 M14 26l3 6',
  'M6 32L24 7 M15 9l8-5 10 9-6 10-4-8z',
  'M9 22V9q2-4 4 0v8V5q2-4 4 0v12V4q2-4 4 0v13V7q2-4 4 0v14l4-5q5-2 3 3L23 32H13L5 20q-1-6 4 2z',
  'M4 26l13-13 8 8-13 13z M17 13l1-6 13 13-6 1 M26 9l5-5 M22 6l1-4 M30 14l4-1',
  'M4 23L9 8h6l2 15 M19 23l2-15h6l5 15 M15 15h6 M4 23a6 6 0 1 0 12 0a6 6 0 1 0-12 0 M20 23a6 6 0 1 0 12 0a6 6 0 1 0-12 0',
  'M6 32l12-15 12 15 M18 17v15 M7 13l21-9 3 7-21 9z'
]
export function toolbar(){
  const nav=document.querySelector('nav')!
  nav.innerHTML=paths.map((p,i)=>`<div><kbd>${i+1}</kbd><svg viewBox="0 0 36 36"><path d="${p}"/></svg><small></small></div>`).join('')
  const slots=Array.from(nav.querySelectorAll('div'))
  let prev=''
  return (slot:number,primary:string,items:boolean[])=>{
    const key=slot+primary+items.join('')
    if(prev===key)return
    prev=key
    const names=[primary,'Axe','Hands',...pickups.map((p,i)=>items[i]?p.name:'Empty')]
    slots.forEach((el,i)=>{
      el.classList.toggle('selected',slot===i)
      el.classList.toggle('empty',names[i]==='Empty')
      el.querySelector('small')!.textContent=names[i]
    })
  }
}
