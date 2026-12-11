jest.mock('../models/usermodel',()=>({
  findOne:jest.fn(),
  create:jest.fn(),
}))
jest.mock('../utils/gmail',()=>jest.fn())
jest.mock('bcrypt',()=>({
  hash:jest.fn(),
  compare:jest.fn(),
}))
const jwt=require('jsonwebtoken')
const bcrypt=require('bcrypt')
const Users=require('../models/usermodel')
const sendemail=require('../utils/gmail')
const {signup,signin}=require('../controllers/usercontrollers')
const {mockres,SELLER_ID}=require('./helpers')

const newuser={username:'rohan',password:'Password1',email:'rohan@test.com',role:'seller'}

describe('signup',()=>{
  beforeEach(()=>{
    sendemail.mockResolvedValue()
    bcrypt.hash.mockResolvedValue('hashed')
  })

  test('hashes the password, saves the user, returns 201 and sends an email',async ()=>{
    Users.findOne.mockResolvedValue(null)
    Users.create.mockResolvedValue({})
    const res=mockres()
    await signup({body:newuser},res)
    expect(bcrypt.hash).toHaveBeenCalledWith('Password1',10)
    expect(Users.create).toHaveBeenCalledWith({...newuser,password:'hashed'})
    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith({msg:"Registration Successfull"})
    expect(sendemail).toHaveBeenCalledWith('rohan@test.com','rohan')
  })

  test('checks both username and email for duplicates',async ()=>{
    Users.findOne.mockResolvedValue(null)
    await signup({body:newuser},mockres())
    expect(Users.findOne).toHaveBeenCalledWith({$or:[{username:'rohan'},{email:'rohan@test.com'}]})
  })

  test('returns 409 when the user already exists',async ()=>{
    Users.findOne.mockResolvedValue({_id:SELLER_ID})
    const res=mockres()
    await signup({body:newuser},res)
    expect(res.status).toHaveBeenCalledWith(409)
    expect(res.json).toHaveBeenCalledWith({msg:"user already exists"})
    expect(Users.create).not.toHaveBeenCalled()
    expect(sendemail).not.toHaveBeenCalled()
  })

  test('an email failure does not reject the request (response already sent)',async ()=>{
    Users.findOne.mockResolvedValue(null)
    sendemail.mockRejectedValue(new Error('smtp down'))
    const spy=jest.spyOn(console,'error').mockImplementation(()=>{})
    const res=mockres()
    await expect(signup({body:newuser},res)).resolves.toBeUndefined()
    await new Promise(setImmediate) //let the .catch run
    expect(res.status).toHaveBeenCalledWith(201)
    expect(spy).toHaveBeenCalledWith('welcome email failed:','smtp down')
    spy.mockRestore()
  })
})

describe('signin',()=>{
  const dbuser={_id:SELLER_ID,email:'rohan@test.com',password:'hashed',role:'seller'}

  test('returns a token containing user id, role and audience',async ()=>{
    Users.findOne.mockResolvedValue(dbuser)
    bcrypt.compare.mockResolvedValue(true)
    const res=mockres()
    await signin({body:{email:'rohan@test.com',password:'Password1'}},res)
    expect(res.status).toHaveBeenCalledWith(200)
    const {token,msg}=res.json.mock.calls[0][0]
    expect(msg).toBe('login successfull')
    const decoded=jwt.verify(token,process.env.JWTSECRET,{audience:'sece backend'})
    expect(decoded).toMatchObject({sub:SELLER_ID,role:'seller',useremail:'rohan@test.com'})
    expect(decoded.exp-decoded.iat).toBe(10*24*60*60)
  })

  test('returns 401 for an unknown email',async ()=>{
    Users.findOne.mockResolvedValue(null)
    const res=mockres()
    await signin({body:{email:'x@test.com',password:'Password1'}},res)
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({msg:"email or password is wrong"})
    expect(bcrypt.compare).not.toHaveBeenCalled()
  })

  test('returns 401 for a wrong password with the same message (no user enumeration)',async ()=>{
    Users.findOne.mockResolvedValue(dbuser)
    bcrypt.compare.mockResolvedValue(false)
    const res=mockres()
    await signin({body:{email:'rohan@test.com',password:'wrong'}},res)
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({msg:"email or password is wrong"})
  })
})
