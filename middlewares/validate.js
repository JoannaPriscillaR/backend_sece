//generic zod validation middleware
//usage: validate({body:schema, query:schema, params:schema})
let validate=(schemas)=>(req,res,next)=>{
  const errors=[]
  for(const key of ['params','query','body']) {
    const schema=schemas[key]
    if(!schema) continue
    const result=schema.safeParse(req[key])
    if(!result.success) {
      for(const issue of result.error.issues) {
        errors.push({
          location:key,
          path:issue.path.join('.'),
          message:issue.message,
        })
      }
      continue
    }
    //express 5 makes req.query a getter, so define the property instead of assigning
    Object.defineProperty(req,key,{
      value:result.data,
      writable:true,
      configurable:true,
      enumerable:true,
    })
  }
  if(errors.length) {
    return res.status(400).json({msg:"validation failed",errors})
  }
  next();
}

module.exports=validate
