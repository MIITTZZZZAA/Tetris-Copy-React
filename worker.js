export default {
  async fetch(req,env){
    const url=new URL(req.url)
    if(url.pathname!='/api/top')return new Response(null,{status:404})
    if(req.method==='POST'){
      if(req.headers.get('Origin')!==url.origin ||
        req.headers.get('Content-Type')!=='application/json' ||
        Number(req.headers.get('Content-Length')??Infinity)>512)
        return new Response(null,{status:403})
      const {name,score}=await req.json().catch(()=>null)??{}
      if(typeof name!=='string'||!/^([\p{L}\p{N}_ -]){1,14}$/u.test(name)||name!==name.trim()||
         !Number.isSafeInteger(score)||score<1||score>100000000)
        return new Response(null,{status:400})
      await env.DB.batch([
        env.DB.prepare('INSERT INTO scores(name,score) VALUES (?,?)').bind(name,score),
        env.DB.prepare('DELETE FROM scores WHERE id IN (SELECT id FROM scores ORDER BY score DESC,id ASC LIMIT -1 OFFSET 10)')
      ])
    }else if(req.method!=='GET')return new Response(null,{status:405})
    const {results}=await env.DB.prepare('SELECT name,score FROM scores ORDER BY score DESC,id ASC LIMIT 10').all()
    return Response.json(results,{headers:{'Cache-Control':'no-store'}})
  }
}
