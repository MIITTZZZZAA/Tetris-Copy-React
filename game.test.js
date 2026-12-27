import test from 'node:test'
import assert from 'node:assert/strict'
import {create,move,clear,fits,W,H} from './game.js'
test('două valuri după prăbușire',()=>{
  const g=create()
  g.board[H-1].fill(1)
  for(let i=0;i<W;i++)g.board[H-2-i%2][i]=2
  clear(g)
  assert.equal(g.score,300)
  assert.equal(g.lines,2)
  assert.ok(g.board.flat().every(x=>!x))
})
test('pereți, rotații și final',()=>{
 for(let i=0;i<50;i++){
  const g=create()
  for(let j=0;j<20;j++)move(g,'left')
  assert.equal(g.x,0)
  move(g,'up')
  assert.ok(fits(g,g.x,g.y))
  for(let j=0;j<H+5&&!g.over;j++)move(g,'drop')
  assert.ok(g.over)
 }
})

test('un set conține șapte tetromino-uri distincte',()=>{
  const g=create(), shapes=new Set()
  for(let i=0;i<7;i++){
    assert.equal(g.p.flat().filter(Boolean).length,4)
    shapes.add(g.p.map(r=>r.map(Number).map(v=>+!!v).join('')).join('/'))
    g.board.forEach(r=>r.fill(0))
    move(g,'drop')
  }
  assert.equal(shapes.size,7)
})
