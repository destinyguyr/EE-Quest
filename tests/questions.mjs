import assert from 'node:assert/strict'
import {bank,sources} from '../game/choices.js'
import {quests} from '../game/quests.js'
import {Formula} from '../game/formula.js'
import {draw,freshRush,strike} from '../game/rush.js'
for (const group of bank){
  for(const q of group){
    assert(q.ask && q.why && sources[q.src], q.ask)
    assert.equal(new Set(q.opts).size,4,q.ask)
    assert(q.opts.every(Boolean))
    assert.match(q.correct,/^[A-D]+$/)
    assert.equal([...new Set(q.correct)].sort().join(''),q.correct)
    assert.equal(q.type,q.correct.length===1?'single':'multi',q.ask)
  }
  for(const mode of ['single','multi','mix']){
    const r=freshRush(mode),book={},seen=new Set()
    const count=group.filter(q=>q.type===mode||mode==='mix').length
    for(let i=0;i<count;i++){
      draw(r,group,book)
      assert(!seen.has(r.id))
      seen.add(r.id)
      const q=group[r.id]
      assert(mode==='mix'||q.type===mode)
      const wrong=q.correct==='A'?'B':'A'
      assert(!strike(r,q,wrong,book).ok)
      assert.equal(book[r.id],1)
      r.answer=''
      assert(strike(r,q,q.correct,book).ok)
      assert(!(r.id in book))
    }
  }
}
for(const group of quests) for(const q of group) q.steps.forEach((p,i)=>{
  assert(p.why && p.ask && p.hint)
  assert(Formula.grade(q,i,p.ans),q.title)
  assert(!Formula.grade(q,i,'('+p.ans+')+0.5'),q.title)
  assert(Formula.grade(q,i,'2*('+p.ans+')/2'),q.title)
})
assert(Formula.grade(quests[0][0],3,'-RD/(1/gm+RS)'))
assert(Formula.grade(quests[0][0],3,'-g_mR_D/(1+g_mR_S)'))
assert(Formula.grade(quests[1][10],1,'-j*cot(beta*l)'))
assert(Formula.grade(quests[1][18],3,'Z+1/(Y+1/ZL)'))
assert(Formula.grade(quests[1][19],2,'Ex^2+Ey^2'))
console.log('Questions:',bank.flat().length,'Derivations:',quests.flat().length,'Steps:',quests.flat().flatMap(q=>q.steps).length)
