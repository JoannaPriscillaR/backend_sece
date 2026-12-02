const product=require('../models/productmodels')

//create operations
let createproducts=async (req,res)=>{
try {
  await product.create(req.body)
  res.status(200).json({msg:"product saved"})
} catch (error) {
    res.json({msg:error.message})
}
}


let bulkproducts=async (req,res)=>{
try {
  await product.insertMany(req.body)
  res.status(201).json({msg:"product saved"})
} catch (error) {
    res.json({msg:error.message})
}
}
//read operation
let fetchallproducts=async (req,res)=>{
try {
    let productslimit=req.query.maxlimit
  let fetchedproducts=await product.find().limit(productslimit);
  res.status(200).json(fetchedproducts)
} catch (error) {
    res.json({msg:error.message})
}
}

let fetchproduct=async (req,res)=>{
try {
    let productid=req.query.pid
  await product.findOne({id:productid})
} catch (error) {
    res.json({msg:error.message})
}
}
//upadte operation
let upadteproduct=async (req,res)=>{
try {
 let prodid=req.params.id
 await product.findByIdAndUpdate(prodid,req.body)
   res.json({msg:"product updated succesfully"})
} catch (error) {
    res.json({msg:error.message})
}
}
//delete opeartions
let deleteproduct=async (req,res)=>{
try {
  let proid=req.params.id
 await product.findByIdAndDelete(proid);
  res.json({msg:"product is delted succesfully"})
} catch (error) {
    res.json({msg:error.message})
}
}
module.exports={createproducts,bulkproducts,fetchallproducts,fetchproduct,upadteproduct,deleteproduct}