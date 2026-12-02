const express=require('express')
const {createproducts,
    bulkproducts,
    fetchallproducts,
    fetchproduct,
    upadteproduct,
    deleteproduct}=require('../controllers/productcontrollers')
const router=express.Router()
router.post('/products',createproducts)
router.post('/bulkproducts',bulkproducts)
router.get('/products',fetchallproducts)
router.get('/product',fetchproduct)
router.patch('/product/:id',upadteproduct)
router.delete('/product/:id',deleteproduct)
module.exports=router