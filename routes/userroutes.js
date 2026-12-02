const {signup,signin}=require('../controllers/usercontrollers')
const express=require('express')
let router=express.Router()
router.post('/register',signup)
router.post('/login',signin)
module.exports=router