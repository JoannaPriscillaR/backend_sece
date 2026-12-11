let Users=require('../models/usermodel')
const bcrypt=require('bcrypt')
const jwt=require('jsonwebtoken')
const sendemail=require('../utils/gmail')
const {AUDIENCE}=require('../middlewares/aunthentication')

//req.body is already validated by zod (see validators/userschemas.js)
let signup= async (req,res)=>{
  const {username,password,email,role}=req.body

  //c2-check whether the username OR email is already taken
  let userfound=await Users.findOne({$or:[{username},{email}]})
  if(userfound){
    return res.status(409).json({msg:"user already exists"})
  }
  //T-hash the passwords before storing them in db
  let hashedpassword=await bcrypt.hash(password,10)
  await Users.create({username,password:hashedpassword,email,role})

  res.status(201).json({msg:"Registration Successfull"})

  //the response is already sent: an email failure must not crash the request
  sendemail(email,username).catch((error)=>{
    console.error('welcome email failed:',error.message)
  })
}

let signin=async (req,res)=>{
  const {email,password}=req.body

  //c2-check the email is correct or not
  let userfound=await Users.findOne({email})
  if(!userfound){
    return res.status(401).json({msg:"email or password is wrong"})
  }
  //c3-check the password is correct or not
  let ispassword=await bcrypt.compare(password,userfound.password)
  if(!ispassword){
    return res.status(401).json({msg:"email or password is wrong"})
  }
  let token=jwt.sign(
    {sub:userfound._id.toString(),useremail:userfound.email,role:userfound.role},
    process.env.JWTSECRET,
    {expiresIn:'10d',audience:AUDIENCE,algorithm:'HS256'}
  )
  res.status(200).json({msg:"login successfull",
    token
  })
}

module.exports={signup,signin}
