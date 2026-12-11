const {z}=require('zod')
const validate=require('../middlewares/validate')
const {mockres}=require('./helpers')

describe('validate middleware',()=>{
  const bodyschema=z.object({name:z.string().trim().min(1),age:z.number()})

  test('calls next and replaces req.body with the parsed data',()=>{
    const req={body:{name:'  rohan  ',age:20,extra:'dropped'}}
    const res=mockres()
    const next=jest.fn()
    validate({body:bodyschema})(req,res,next)
    expect(next).toHaveBeenCalledTimes(1)
    //trimmed, and unknown keys stripped
    expect(req.body).toEqual({name:'rohan',age:20})
  })

  test('returns 400 with every issue when the body is invalid',()=>{
    const req={body:{name:'',age:'twenty'}}
    const res=mockres()
    const next=jest.fn()
    validate({body:bodyschema})(req,res,next)
    expect(next).not.toHaveBeenCalled()
    expect(res.status).toHaveBeenCalledWith(400)
    const payload=res.json.mock.calls[0][0]
    expect(payload.msg).toBe('validation failed')
    expect(payload.errors).toEqual(expect.arrayContaining([
      expect.objectContaining({location:'body',path:'name'}),
      expect.objectContaining({location:'body',path:'age'}),
    ]))
  })

  test('returns 400 when the body is missing',()=>{
    const req={}
    const res=mockres()
    const next=jest.fn()
    validate({body:bodyschema})(req,res,next)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(next).not.toHaveBeenCalled()
  })

  test('can overwrite a getter-only req.query (express 5 behaviour)',()=>{
    const req={}
    Object.defineProperty(req,'query',{get:()=>({limit:'5'}),configurable:true,enumerable:true})
    const res=mockres()
    const next=jest.fn()
    validate({query:z.object({limit:z.coerce.number()})})(req,res,next)
    expect(next).toHaveBeenCalledTimes(1)
    expect(req.query).toEqual({limit:5})
  })

  test('reports errors from params, query and body together',()=>{
    const req={params:{id:'x'},query:{n:'abc'},body:{}}
    const res=mockres()
    const next=jest.fn()
    validate({
      params:z.object({id:z.string().length(24)}),
      query:z.object({n:z.coerce.number()}),
      body:z.object({a:z.string()}),
    })(req,res,next)
    const locations=res.json.mock.calls[0][0].errors.map((e)=>e.location)
    expect(locations).toEqual(['params','query','body'])
  })

  test('does nothing for locations without a schema',()=>{
    const original={anything:true}
    const req={body:original,query:{q:'1'}}
    const res=mockres()
    const next=jest.fn()
    validate({})(req,res,next)
    expect(next).toHaveBeenCalledTimes(1)
    expect(req.body).toBe(original)
  })
})
