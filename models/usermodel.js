const mongoose=require('mongoose')

let userschema=new mongoose.Schema({
    username:{type:String,required:true,unique:true,trim:true},
    password:{type:String,required:true}, //bcrypt hash; plain password rules live in validators/userschemas.js
    email:{type:String,required:true,unique:true,lowercase:true,trim:true},
    role:{type:String,enum:["seller","buyer","admin"],required:true},
},{timestamps:true})

let Users=mongoose.model('users',userschema)

module.exports=Users