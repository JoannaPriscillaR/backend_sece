jest.mock('../models/usermodel',()=>({findOne:jest.fn().mockResolvedValue(null),create:jest.fn()}))
const request=require('supertest')
const app=require('../app')

describe('auth rate limiter',()=>{
  test('blocks login after 20 attempts in the window',async ()=>{
    for(let i=0;i<20;i++){
      const res=await request(app).post('/api/login').send({email:'a@b.com',password:'x'})
      expect(res.status).toBe(401)
    }
    const blocked=await request(app).post('/api/login').send({email:'a@b.com',password:'x'})
    expect(blocked.status).toBe(429)
    expect(blocked.body).toEqual({msg:"too many attempts, try again later"})
  })

  test('other routes are not affected by the auth limiter',async ()=>{
    const res=await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.headers.ratelimit).toBeDefined()
  })
})
