const {signupschema,signinschema}=require('../validators/userschemas')
const {
  productschema,
  bulkproductschema,
  updateproductschema,
  idparamschema,
  fetchproductqueryschema,
  listproductsqueryschema,
}=require('../validators/productschemas')

const validuser={username:'rohan_1',email:'Rohan@Test.com ',password:'Password1',role:'seller'}
const validproduct={title:'Phone',price:999,image:'https://img/x.png'}

describe('signup schema',()=>{
  test('accepts a valid user and normalises the email',()=>{
    const result=signupschema.safeParse(validuser)
    expect(result.success).toBe(true)
    expect(result.data.email).toBe('rohan@test.com')
  })

  test('rejects self-registration as admin (privilege escalation)',()=>{
    expect(signupschema.safeParse({...validuser,role:'admin'}).success).toBe(false)
  })

  test.each([
    ['missing username',{username:undefined}],
    ['short username',{username:'ab'}],
    ['username with html',{username:'<script>'}],
    ['invalid email',{email:'not-an-email'}],
    ['short password',{password:'Pa1'}],
    ['password without number',{password:'Password'}],
    ['password without uppercase',{password:'password1'}],
    ['password without lowercase',{password:'PASSWORD1'}],
    ['password longer than 72',{password:'Aa1'+'x'.repeat(70)}],
    ['unknown role',{role:'superuser'}],
    ['non-string password (NoSQL injection object)',{password:{$ne:null}}],
  ])('rejects %s',(_name,override)=>{
    expect(signupschema.safeParse({...validuser,...override}).success).toBe(false)
  })
})

describe('signin schema',()=>{
  test('accepts valid credentials and lowercases email',()=>{
    const result=signinschema.safeParse({email:'A@B.COM',password:'x'})
    expect(result.success).toBe(true)
    expect(result.data.email).toBe('a@b.com')
  })

  test.each([
    ['missing email',{password:'x'}],
    ['missing password',{email:'a@b.com'}],
    ['empty password',{email:'a@b.com',password:''}],
    ['NoSQL injection in email',{email:{$gt:''},password:'x'}],
  ])('rejects %s',(_name,body)=>{
    expect(signinschema.safeParse(body).success).toBe(false)
  })
})

describe('product schemas',()=>{
  test('accepts a valid product and strips sellerId (mass assignment)',()=>{
    const result=productschema.safeParse({...validproduct,sellerId:'64b7f0c2a1b2c3d4e5f60718'})
    expect(result.success).toBe(true)
    expect(result.data).not.toHaveProperty('sellerId')
  })

  test.each([
    ['missing title',{title:undefined}],
    ['blank title',{title:'   '}],
    ['string price',{price:'999'}],
    ['negative price',{price:-1}],
    ['missing image',{image:undefined}],
  ])('rejects %s',(_name,override)=>{
    expect(productschema.safeParse({...validproduct,...override}).success).toBe(false)
  })

  test('bulk schema requires a non-empty array of at most 100 valid products',()=>{
    expect(bulkproductschema.safeParse([validproduct]).success).toBe(true)
    expect(bulkproductschema.safeParse([]).success).toBe(false)
    expect(bulkproductschema.safeParse(validproduct).success).toBe(false)
    expect(bulkproductschema.safeParse(Array(101).fill(validproduct)).success).toBe(false)
    expect(bulkproductschema.safeParse([validproduct,{title:'x'}]).success).toBe(false)
  })

  test('update schema allows partial updates only with known fields',()=>{
    expect(updateproductschema.safeParse({price:10}).success).toBe(true)
    expect(updateproductschema.safeParse({}).success).toBe(false)
    expect(updateproductschema.safeParse({sellerId:'64b7f0c2a1b2c3d4e5f60718'}).success).toBe(false)
    expect(updateproductschema.safeParse({price:-5}).success).toBe(false)
  })

  test('id param and pid query must be ObjectIds',()=>{
    expect(idparamschema.safeParse({id:'64b7f0c2a1b2c3d4e5f60718'}).success).toBe(true)
    expect(idparamschema.safeParse({id:'123'}).success).toBe(false)
    expect(fetchproductqueryschema.safeParse({pid:'64b7f0c2a1b2c3d4e5f60718'}).success).toBe(true)
    expect(fetchproductqueryschema.safeParse({}).success).toBe(false)
  })

  test('maxlimit is coerced, defaulted and bounded',()=>{
    expect(listproductsqueryschema.parse({})).toEqual({maxlimit:20})
    expect(listproductsqueryschema.parse({maxlimit:'5'})).toEqual({maxlimit:5})
    expect(listproductsqueryschema.safeParse({maxlimit:'abc'}).success).toBe(false)
    expect(listproductsqueryschema.safeParse({maxlimit:'0'}).success).toBe(false)
    expect(listproductsqueryschema.safeParse({maxlimit:'101'}).success).toBe(false)
    expect(listproductsqueryschema.safeParse({maxlimit:'2.5'}).success).toBe(false)
  })
})
