const {signup,signin}=require('../controllers/usercontrollers')
const express=require('express')
const validate=require('../middlewares/validate')
const {authlimiter}=require('../middlewares/ratelimit')
const {signupschema,signinschema}=require('../validators/userschemas')
let router=express.Router()
router.post('/register',authlimiter,validate({body:signupschema}),signup)
router.post('/login',authlimiter,validate({body:signinschema}),signin)
module.exports=router
