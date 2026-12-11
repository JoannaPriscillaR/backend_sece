const {notfound,globalerrors}=require('../middlewares/globalcatches')
const {mockres}=require('./helpers')

describe('notfound middleware',()=>{
  test('returns 404 json',()=>{
    const res=mockres()
    notfound({},res)
    expect(res.status).toHaveBeenCalledWith(404)
    expect(res.json).toHaveBeenCalledWith({msg:"route not found"})
  })
})

describe('global error handler',()=>{
  test('returns a generic 500 and does NOT call next after responding',()=>{
    const res=mockres()
    const next=jest.fn()
    globalerrors(new Error('db password is hunter2'),{},res,next)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({msg:"Something Went Wrong❌"})
    //internal message must not leak to the client
    expect(JSON.stringify(res.json.mock.calls)).not.toContain('hunter2')
    expect(next).not.toHaveBeenCalled()
  })

  test('delegates to express when headers were already sent',()=>{
    const res=mockres()
    res.headersSent=true
    const next=jest.fn()
    const err=new Error('late')
    globalerrors(err,{},res,next)
    expect(next).toHaveBeenCalledWith(err)
    expect(res.status).not.toHaveBeenCalled()
  })

  test.each([
    ['malformed JSON',Object.assign(new Error('x'),{type:'entity.parse.failed'}),400,{msg:"invalid JSON body"}],
    ['body too large',Object.assign(new Error('x'),{type:'entity.too.large'}),413,{msg:"request body too large"}],
    ['mongoose CastError',Object.assign(new Error('x'),{name:'CastError',path:'_id'}),400,{msg:"invalid _id"}],
    ['mongoose ValidationError',Object.assign(new Error('x'),{name:'ValidationError'}),400,{msg:"validation failed"}],
    ['mongo duplicate key',Object.assign(new Error('x'),{code:11000}),409,{msg:"resource already exists"}],
  ])('maps %s to the right status',(_name,err,status,body)=>{
    const res=mockres()
    globalerrors(err,{},res,jest.fn())
    expect(res.status).toHaveBeenCalledWith(status)
    expect(res.json).toHaveBeenCalledWith(body)
  })
})
