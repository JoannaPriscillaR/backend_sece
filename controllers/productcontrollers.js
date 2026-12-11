const product=require('../models/productmodels')

//admins can touch any product, sellers only their own
const ownershipfilter=(req,id)=>{
  const filter={_id:id}
  if(req.user.role!=='admin') filter.sellerId=req.user.sub
  return filter
}

//NOTE: express 5 forwards rejected promises to the global error handler,
//so controllers don't need try/catch just to return a 500.

//create operations
let createproducts=async (req,res)=>{
  const created=await product.create({...req.body,sellerId:req.user.sub})
  res.status(201).json({msg:"product saved",product:created})
}

let bulkproducts=async (req,res)=>{
  const docs=req.body.map((item)=>({...item,sellerId:req.user.sub}))
  const created=await product.insertMany(docs)
  res.status(201).json({msg:"products saved",count:created.length})
}

//read operation
let fetchallproducts=async (req,res)=>{
  const fetchedproducts=await product.find().limit(req.query.maxlimit)
  res.status(200).json(fetchedproducts)
}

let fetchproduct=async (req,res)=>{
  const found=await product.findById(req.query.pid)
  if(!found) return res.status(404).json({msg:"product not found"})
  res.status(200).json(found)
}

//update operation
let upadteproduct=async (req,res)=>{
  const updated=await product.findOneAndUpdate(
    ownershipfilter(req,req.params.id),
    req.body,
    {returnDocument:'after',runValidators:true}
  )
  if(!updated) return res.status(404).json({msg:"product not found"})
  res.status(200).json({msg:"product updated successfully",product:updated})
}

//delete operations
let deleteproduct=async (req,res)=>{
  const deleted=await product.findOneAndDelete(ownershipfilter(req,req.params.id))
  if(!deleted) return res.status(404).json({msg:"product not found"})
  res.status(200).json({msg:"product deleted successfully"})
}

module.exports={createproducts,bulkproducts,fetchallproducts,fetchproduct,upadteproduct,deleteproduct}
