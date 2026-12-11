let notfound=(req,res)=>{
  res.status(404).json({msg:"route not found"})
}

let globalerrors=(err,req,res,next)=>{
  //response already started -> let express close the connection
  if(res.headersSent) return next(err)

  //malformed JSON body or body too large (thrown by express.json)
  if(err.type==='entity.parse.failed') {
    return res.status(400).json({msg:"invalid JSON body"})
  }
  if(err.type==='entity.too.large') {
    return res.status(413).json({msg:"request body too large"})
  }
  //mongoose: invalid ObjectId etc.
  if(err.name==='CastError') {
    return res.status(400).json({msg:`invalid ${err.path}`})
  }
  if(err.name==='ValidationError') {
    return res.status(400).json({msg:"validation failed"})
  }
  //mongo duplicate key
  if(err.code===11000) {
    return res.status(409).json({msg:"resource already exists"})
  }

  if(process.env.NODE_ENV!=='test') console.error(err.stack)
  //never leak internal error messages to the client
  res.status(500).json({msg:"Something Went Wrong❌"})
}

module.exports={notfound,globalerrors}
