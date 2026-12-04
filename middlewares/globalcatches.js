let globalerrors=(err,req,res,next)=>{
   console.error(err.stack)
   res.status(500).send('Something Went Wrong❌')
   next();
}

module.exports=globalerrors