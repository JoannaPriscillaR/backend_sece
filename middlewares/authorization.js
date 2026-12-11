let accessroles=(...roles)=>(req,res,next)=>{
  //auth middleware must run first; without a user we can't decide the role
  if(!req.user) {
    return res.status(401).json({msg:"authentication required"})
  }
  if(!roles.includes(req.user.role))
  {
    return res.status(403).json({msg:"Access Denied"})
  }
  next();
}
module.exports=accessroles
