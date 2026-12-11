const jwt=require('jsonwebtoken')
const {AUDIENCE}=require('../middlewares/aunthentication')

const SELLER_ID='64b7f0c2a1b2c3d4e5f60718'
const OTHER_ID='64b7f0c2a1b2c3d4e5f60719'
const PRODUCT_ID='64b7f0c2a1b2c3d4e5f6071a'

const maketoken=(payload={},options={})=>jwt.sign(
  {sub:SELLER_ID,useremail:'seller@test.com',role:'seller',...payload},
  process.env.JWTSECRET,
  {expiresIn:'1h',audience:AUDIENCE,...options}
)

//fake express response: every method is a jest mock and chains like express
const mockres=()=>{
  const res={}
  res.status=jest.fn().mockReturnValue(res)
  res.json=jest.fn().mockReturnValue(res)
  res.send=jest.fn().mockReturnValue(res)
  res.headersSent=false
  return res
}

module.exports={maketoken,mockres,SELLER_ID,OTHER_ID,PRODUCT_ID}
