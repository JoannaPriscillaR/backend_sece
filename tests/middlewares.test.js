// UNIT tests: call each middleware directly with fake req/res/next
const jwt=require('jsonwebtoken')
const validate=require('../middlewares/validate')
const uservalidate=require('../middlewares/uservalidate')
const accessroles=require('../middlewares/authorization')
const auth=require('../middlewares/aunthentication')

// fake res object: status() returns res so .status(400).json(...) works
const mockRes=()=>{
  const res={}
  res.status=jest.fn().mockReturnValue(res)
  res.json=jest.fn().mockReturnValue(res)
  return res
}

describe('product validate middleware',()=>{
  test('valid product calls next()',()=>{
    const req={body:{title:'Pen',price:10,image:'pen.png'}}
    const res=mockRes(); const next=jest.fn()
    validate(req,res,next)
    expect(next).toHaveBeenCalled()
  })

  test('invalid product returns 400',()=>{
    const req={body:{title:'Pen',price:0}}
    const res=mockRes(); const next=jest.fn()
    validate(req,res,next)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(next).not.toHaveBeenCalled()
  })
})

describe('user validate middleware',()=>{
  test('valid user calls next()',()=>{
    const req={body:{username:'ravi',password:'12345678',email:'ravi@test.com',role:'buyer'}}
    const res=mockRes(); const next=jest.fn()
    uservalidate(req,res,next)
    expect(next).toHaveBeenCalled()
  })

  test('short password / bad email / bad role returns 400',()=>{
    const req={body:{username:'ravi',password:'123',email:'nope',role:'king'}}
    const res=mockRes(); const next=jest.fn()
    uservalidate(req,res,next)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(next).not.toHaveBeenCalled()
  })
})

describe('authorization middleware',()=>{
  test('allowed role calls next()',()=>{
    const res=mockRes(); const next=jest.fn()
    accessroles('seller','admin')({user:{role:'seller'}},res,next)
    expect(next).toHaveBeenCalled()
  })

  test('other role gets 403',()=>{
    const res=mockRes(); const next=jest.fn()
    accessroles('seller','admin')({user:{role:'buyer'}},res,next)
    expect(res.status).toHaveBeenCalledWith(403)
    expect(next).not.toHaveBeenCalled()
  })
})

describe('authentication middleware',()=>{
  test('valid token sets req.user and calls next()',async ()=>{
    const token=jwt.sign({role:'buyer'},process.env.JWTSECRET)
    const req={headers:{authorization:`Bearer ${token}`}}
    const res=mockRes(); const next=jest.fn()
    await auth(req,res,next)
    expect(next).toHaveBeenCalled()
    expect(req.user.role).toBe('buyer')
  })

  test('invalid token returns 401',async ()=>{
    const req={headers:{authorization:'Bearer garbage'}}
    const res=mockRes(); const next=jest.fn()
    await auth(req,res,next)
    expect(res.status).toHaveBeenCalledWith(401)
    expect(next).not.toHaveBeenCalled()
  })

  test('missing Authorization header returns 401',async ()=>{
    const req={headers:{}}
    const res=mockRes(); const next=jest.fn()
    await auth(req,res,next)
    expect(res.status).toHaveBeenCalledWith(401)
  })
})
