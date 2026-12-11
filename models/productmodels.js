const mongoose=require('mongoose')
let productschema=new mongoose.Schema({
  title:{type:String,required:true},
  price:{type:Number,required:true},
  image:{type:String,required:true},
  sellerId:{type:mongoose.Schema.Types.ObjectId,ref:'users',required:true},
},{timestamps:true})
let product=mongoose.model('products',productschema)
module.exports=product