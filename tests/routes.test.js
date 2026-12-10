// INTEGRATION tests: real Express app + supertest, but the DB and email are mocked
const request=require('supertest')
const jwt=require('jsonwebtoken')
const bcrypt=require('bcrypt')

jest.mock('../models/usermodel')       // no real MongoDB
jest.mock('../models/productmodels')
jest.mock('../utils/gmail',()=>jest.fn()) // no real emails

const Users=require('../models/usermodel')
const Product=require('../models/productmodels')
const app=require('../app')

const tokenFor=(role)=>jwt.sign({useremail:'a@test.com',role},process.env.JWTSECRET)

beforeEach(()=>jest.clearAllMocks())

test('GET /health',async ()=>{
  const res=await request(app).get('/health')
  expect(res.status).toBe(200)
})

describe('POST /api/register',()=>{
  const newUser={username:'ravi',password:'12345678',email:'ravi@test.com',role:'buyer'}

  test('registers a new user with a hashed password',async ()=>{
    Users.findOne.mockResolvedValue(null)
    Users.create.mockResolvedValue({})
    const res=await request(app).post('/api/register').send(newUser)
    expect(res.body.msg).toBe('Registration Successfull')
    const saved=Users.create.mock.calls[0][0]
    expect(saved.password).not.toBe(newUser.password) // never store plain text
  })

  test('rejects an existing user',async ()=>{
    Users.findOne.mockResolvedValue({username:'ravi'})
    const res=await request(app).post('/api/register').send(newUser)
    expect(res.body.msg).toBe('user already exists')
    expect(Users.create).not.toHaveBeenCalled()
  })

  test('rejects invalid body with 400',async ()=>{
    const res=await request(app).post('/api/register').send({username:'ravi'})
    expect(res.status).toBe(400)
  })
})

describe('POST /api/login',()=>{
  test('correct password returns a token',async ()=>{
    const hash=await bcrypt.hash('12345678',4)
    Users.findOne.mockResolvedValue({email:'ravi@test.com',password:hash,role:'buyer'})
    const res=await request(app).post('/api/login').send({email:'ravi@test.com',password:'12345678'})
    expect(res.body.token).toBeDefined()
    expect(jwt.verify(res.body.token,process.env.JWTSECRET).role).toBe('buyer')
  })

  test('wrong password returns no token',async ()=>{
    const hash=await bcrypt.hash('12345678',4)
    Users.findOne.mockResolvedValue({email:'ravi@test.com',password:hash,role:'buyer'})
    const res=await request(app).post('/api/login').send({email:'ravi@test.com',password:'wrongpass'})
    expect(res.body.token).toBeUndefined()
    expect(res.body.msg).toBe('email or password is wrong')
  })
})

describe('products routes',()=>{
  const product={title:'Pen',price:10,image:'pen.png'}

  test('no token -> 401',async ()=>{
    const res=await request(app).get('/products')
    expect(res.status).toBe(401)
  })

  test('buyer can list products',async ()=>{
    Product.find.mockReturnValue({limit:jest.fn().mockResolvedValue([product])})
    const res=await request(app).get('/products').set('Authorization',`Bearer ${tokenFor('buyer')}`)
    expect(res.status).toBe(200)
    expect(res.body).toEqual([product])
  })

  test('buyer cannot create a product -> 403',async ()=>{
    const res=await request(app).post('/products').set('Authorization',`Bearer ${tokenFor('buyer')}`).send(product)
    expect(res.status).toBe(403)
    expect(Product.create).not.toHaveBeenCalled()
  })

  test('seller can create a product',async ()=>{
    Product.create.mockResolvedValue(product)
    const res=await request(app).post('/products').set('Authorization',`Bearer ${tokenFor('seller')}`).send(product)
    expect(res.status).toBe(200)
    expect(Product.create).toHaveBeenCalledWith(product)
  })

  test('seller with invalid product -> 400',async ()=>{
    const res=await request(app).post('/products').set('Authorization',`Bearer ${tokenFor('seller')}`).send({title:'Pen'})
    expect(res.status).toBe(400)
  })
})
