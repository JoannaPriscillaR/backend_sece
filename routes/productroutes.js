const express=require('express')
const validate=require('../middlewares/validate')
const auth=require('../middlewares/aunthentication')
const accessroles=require('../middlewares/authorization')
const {createproducts,
    bulkproducts,
    fetchallproducts,
    fetchproduct,
    upadteproduct,
    deleteproduct}=require('../controllers/productcontrollers')
const router=express.Router()
router.post('/products',auth,accessroles("seller","admin"),validate,createproducts)
router.post('/bulkproducts',auth,accessroles("seller","admin"),bulkproducts)
router.get('/products',auth,fetchallproducts)
router.get('/product',auth,fetchproduct)
router.patch('/product/:id',auth,accessroles("seller","admin"),upadteproduct)
router.delete('/product/:id',auth,accessroles("seller","admin"),deleteproduct)
module.exports=router