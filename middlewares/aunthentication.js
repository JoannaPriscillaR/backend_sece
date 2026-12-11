//client will send the token -> verify the token
const jwt=require('jsonwebtoken')

const AUDIENCE='sece backend'

let auth=(req,res,next)=>{
  const header=req.headers.authorization
  //header may be missing entirely -> don't call .split on undefined
  if(!header || typeof header!=='string') {
    return res.status(401).json({msg:"token is required"})
  }
  const [scheme,token]=header.split(' ')
  if(scheme!=='Bearer' || !token) {
    return res.status(401).json({msg:"token is required"})
  }
  try {
    req.user=jwt.verify(token,process.env.JWTSECRET,{
      algorithms:['HS256'],
      audience:AUDIENCE,
    })
    next();
  } catch (error) {
    res.status(401).json({
      msg:"authentication failed"
    })
  }
}
module.exports=auth
module.exports.AUDIENCE=AUDIENCE
