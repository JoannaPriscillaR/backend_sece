const jwt=require('jsonwebtoken')
const auth=require('../middlewares/aunthentication')
const {maketoken,mockres,SELLER_ID}=require('./helpers')

describe('authentication middleware',()=>{
  test('calls next and sets req.user for a valid Bearer token',()=>{
    //arrange
    const req={headers:{authorization:`Bearer ${maketoken()}`}}
    const res=mockres()
    const next=jest.fn()
    //act
    auth(req,res,next)
    //assert
    expect(next).toHaveBeenCalledTimes(1)
    expect(req.user).toMatchObject({sub:SELLER_ID,role:'seller',useremail:'seller@test.com'})
    expect(res.status).not.toHaveBeenCalled()
  })

  test('returns 401 instead of crashing when the Authorization header is missing',()=>{
    const req={headers:{}}
    const res=mockres()
    const next=jest.fn()
    expect(()=>auth(req,res,next)).not.toThrow()
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({msg:"token is required"})
    expect(next).not.toHaveBeenCalled()
  })

  test.each([
    ['empty header',''],
    ['scheme only','Bearer'],
    ['scheme with empty token','Bearer '],
    ['wrong scheme',`Basic ${'abc'}`],
    ['token without scheme','sometoken'],
  ])('returns 401 for %s',(_name,header)=>{
    const req={headers:{authorization:header}}
    const res=mockres()
    const next=jest.fn()
    auth(req,res,next)
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({msg:"token is required"})
    expect(next).not.toHaveBeenCalled()
  })

  test.each([
    ['a garbage token','Bearer not.a.jwt'],
    ['a token signed with another secret',`Bearer ${jwt.sign({role:'admin',aud:'sece backend'},'wrong-secret')}`],
    ['an expired token',`Bearer ${maketoken({},{expiresIn:-10})}`],
    ['a token for another audience',`Bearer ${maketoken({},{audience:'other app'})}`],
    ['a token without an audience',`Bearer ${jwt.sign({role:'admin'},'test-secret')}`],
    ['an unsigned (alg none) token',`Bearer ${jwt.sign({role:'admin',aud:'sece backend'},null,{algorithm:'none'})}`],
  ])('returns 401 "authentication failed" for %s',(_name,header)=>{
    const req={headers:{authorization:header}}
    const res=mockres()
    const next=jest.fn()
    auth(req,res,next)
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({msg:"authentication failed"})
    expect(next).not.toHaveBeenCalled()
    expect(req.user).toBeUndefined()
  })
})
