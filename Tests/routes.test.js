//end-to-end through the express app (auth -> roles -> zod -> controller -> error handler)
//the mongoose models are mocked, so no database is needed
jest.mock('../models/productmodels',()=>({
  create:jest.fn(),
  insertMany:jest.fn(),
  find:jest.fn(),
  findById:jest.fn(),
  findOneAndUpdate:jest.fn(),
  findOneAndDelete:jest.fn(),
}))
jest.mock('../models/usermodel',()=>({
  findOne:jest.fn(),
  create:jest.fn(),
}))
jest.mock('../utils/gmail',()=>jest.fn().mockResolvedValue())

const request=require('supertest')
const bcrypt=require('bcrypt')
const app=require('../app')
const product=require('../models/productmodels')
const Users=require('../models/usermodel')
const {maketoken,SELLER_ID,PRODUCT_ID}=require('./helpers')

const sellertoken=`Bearer ${maketoken()}`
const buyertoken=`Bearer ${maketoken({role:'buyer'})}`
const validproduct={title:'Phone',price:999,image:'img.png'}

describe('general',()=>{
  test('GET /health works without a token',async ()=>{
    const res=await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({msg:"server is active 🟢"})
  })

  test('sets security headers (helmet)',async ()=>{
    const res=await request(app).get('/health')
    expect(res.headers['x-content-type-options']).toBe('nosniff')
    expect(res.headers['x-powered-by']).toBeUndefined()
  })

  test('unknown routes return 404 JSON',async ()=>{
    const res=await request(app).get('/api/nope').set('Authorization',sellertoken)
    expect(res.status).toBe(404)
    expect(res.body).toEqual({msg:"route not found"})
  })

  test('malformed JSON returns 400 instead of 500',async ()=>{
    const res=await request(app)
      .post('/products')
      .set('Authorization',sellertoken)
      .set('Content-Type','application/json')
      .send('{"title":')
    expect(res.status).toBe(400)
    expect(res.body).toEqual({msg:"invalid JSON body"})
  })
})

describe('POST /api/register',()=>{
  test('201 for a valid user',async ()=>{
    Users.findOne.mockResolvedValue(null)
    Users.create.mockResolvedValue({})
    const res=await request(app).post('/api/register').send({
      username:'rohan',email:'ROHAN@test.com',password:'Password1',role:'buyer',
    })
    expect(res.status).toBe(201)
    //email was normalised by zod before reaching the controller
    expect(Users.create).toHaveBeenCalledWith(expect.objectContaining({email:'rohan@test.com'}))
    //plain password never stored
    expect(Users.create.mock.calls[0][0].password).not.toBe('Password1')
  })

  test('400 with details for invalid input',async ()=>{
    const res=await request(app).post('/api/register').send({username:'r',email:'bad',password:'123',role:'admin'})
    expect(res.status).toBe(400)
    const paths=res.body.errors.map((e)=>e.path).sort()
    expect(paths).toEqual(expect.arrayContaining(['email','password','role','username']))
    expect(Users.create).not.toHaveBeenCalled()
  })

  test('409 when the user exists',async ()=>{
    Users.findOne.mockResolvedValue({_id:SELLER_ID})
    const res=await request(app).post('/api/register').send({
      username:'rohan',email:'rohan@test.com',password:'Password1',role:'buyer',
    })
    expect(res.status).toBe(409)
  })
})

describe('POST /api/login',()=>{
  test('200 with a token that works on protected routes',async ()=>{
    const hash=await bcrypt.hash('Password1',4)
    Users.findOne.mockResolvedValue({_id:SELLER_ID,email:'rohan@test.com',password:hash,role:'seller'})
    const login=await request(app).post('/api/login').send({email:'rohan@test.com',password:'Password1'})
    expect(login.status).toBe(200)
    expect(login.body.token).toEqual(expect.any(String))

    product.create.mockResolvedValue({})
    const res=await request(app)
      .post('/products')
      .set('Authorization',`Bearer ${login.body.token}`)
      .send(validproduct)
    expect(res.status).toBe(201)
    expect(product.create).toHaveBeenCalledWith({...validproduct,sellerId:SELLER_ID})
  })

  test('401 for wrong credentials',async ()=>{
    Users.findOne.mockResolvedValue(null)
    const res=await request(app).post('/api/login').send({email:'x@test.com',password:'whatever'})
    expect(res.status).toBe(401)
  })

  test('400 for a NoSQL injection payload (never reaches the db)',async ()=>{
    const res=await request(app).post('/api/login').send({email:{$gt:''},password:{$gt:''}})
    expect(res.status).toBe(400)
    expect(Users.findOne).not.toHaveBeenCalled()
  })
})

describe('product routes: authentication & authorization',()=>{
  test.each([
    ['post','/products'],
    ['post','/bulkproducts'],
    ['get','/products'],
    ['get',`/product?pid=${PRODUCT_ID}`],
    ['patch',`/product/${PRODUCT_ID}`],
    ['delete',`/product/${PRODUCT_ID}`],
  ])('%s %s returns 401 without a token (no crash)',async (method,url)=>{
    const res=await request(app)[method](url)
    expect(res.status).toBe(401)
    expect(res.body).toEqual({msg:"token is required"})
  })

  test.each([
    ['post','/products'],
    ['post','/bulkproducts'],
    ['patch',`/product/${PRODUCT_ID}`],
    ['delete',`/product/${PRODUCT_ID}`],
  ])('%s %s returns 403 for a buyer',async (method,url)=>{
    const res=await request(app)[method](url).set('Authorization',buyertoken).send(validproduct)
    expect(res.status).toBe(403)
  })

  test('buyers can read products',async ()=>{
    product.find.mockReturnValue({limit:jest.fn().mockResolvedValue([])})
    const res=await request(app).get('/products').set('Authorization',buyertoken)
    expect(res.status).toBe(200)
  })
})

describe('product routes: validation',()=>{
  test('POST /products ignores a client-supplied sellerId',async ()=>{
    product.create.mockResolvedValue({})
    await request(app).post('/products').set('Authorization',sellertoken)
      .send({...validproduct,sellerId:'64b7f0c2a1b2c3d4e5f600ff'})
    expect(product.create).toHaveBeenCalledWith({...validproduct,sellerId:SELLER_ID})
  })

  test('POST /products rejects invalid data',async ()=>{
    const res=await request(app).post('/products').set('Authorization',sellertoken).send({title:'',price:'free'})
    expect(res.status).toBe(400)
    expect(product.create).not.toHaveBeenCalled()
  })

  test('POST /bulkproducts rejects a non-array body',async ()=>{
    const res=await request(app).post('/bulkproducts').set('Authorization',sellertoken).send(validproduct)
    expect(res.status).toBe(400)
  })

  test('GET /products uses default limit 20 and rejects bad maxlimit',async ()=>{
    const limit=jest.fn().mockResolvedValue([])
    product.find.mockReturnValue({limit})
    await request(app).get('/products').set('Authorization',sellertoken)
    expect(limit).toHaveBeenCalledWith(20)

    const bad=await request(app).get('/products?maxlimit=abc').set('Authorization',sellertoken)
    expect(bad.status).toBe(400)
  })

  test('GET /product returns the product, 404 when missing, 400 for a bad id',async ()=>{
    product.findById.mockResolvedValueOnce({_id:PRODUCT_ID}).mockResolvedValueOnce(null)
    const ok=await request(app).get(`/product?pid=${PRODUCT_ID}`).set('Authorization',sellertoken)
    expect(ok.status).toBe(200)
    expect(ok.body).toEqual({_id:PRODUCT_ID})

    const missing=await request(app).get(`/product?pid=${PRODUCT_ID}`).set('Authorization',sellertoken)
    expect(missing.status).toBe(404)

    const bad=await request(app).get('/product?pid=123').set('Authorization',sellertoken)
    expect(bad.status).toBe(400)
  })

  test('PATCH /product/:id rejects bad id, empty body and sellerId changes',async ()=>{
    const badid=await request(app).patch('/product/123').set('Authorization',sellertoken).send({price:1})
    expect(badid.status).toBe(400)
    const empty=await request(app).patch(`/product/${PRODUCT_ID}`).set('Authorization',sellertoken).send({})
    expect(empty.status).toBe(400)
    const owner=await request(app).patch(`/product/${PRODUCT_ID}`).set('Authorization',sellertoken)
      .send({sellerId:'64b7f0c2a1b2c3d4e5f600ff'})
    expect(owner.status).toBe(400)
    expect(product.findOneAndUpdate).not.toHaveBeenCalled()
  })

  test('DELETE /product/:id returns 404 for a product the seller does not own',async ()=>{
    product.findOneAndDelete.mockResolvedValue(null)
    const res=await request(app).delete(`/product/${PRODUCT_ID}`).set('Authorization',sellertoken)
    expect(res.status).toBe(404)
  })

  test('unexpected db errors become a generic 500',async ()=>{
    const spy=jest.spyOn(console,'error').mockImplementation(()=>{})
    product.findById.mockRejectedValue(new Error('secret internal detail'))
    const res=await request(app).get(`/product?pid=${PRODUCT_ID}`).set('Authorization',sellertoken)
    expect(res.status).toBe(500)
    expect(JSON.stringify(res.body)).not.toContain('secret internal detail')
    spy.mockRestore()
  })
})
