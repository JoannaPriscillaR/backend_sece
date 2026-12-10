const {z}=require('zod')

let userzodschema=z.object({
    username:z.string(),
    password:z.string().min(8),
    email:z.email(),
    role:z.enum(["buyer","seller","admin"])
})

const uservalidate=(req,res,next)=>{
  let uservalid=userzodschema.safeParse(req.body)
  if(!uservalid.success) return res.status(400).json({
    msg:"user validation failed"
  })
  next();
}

module.exports=uservalidate