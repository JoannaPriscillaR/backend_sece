const express=require('express')
const auth=require('../middlewares/aunthentication')
const accessroles=require('../middlewares/authorization')
const validate=require('../middlewares/validate')
const {
  productschema,
  bulkproductschema,
  updateproductschema,
  idparamschema,
  fetchproductqueryschema,
  listproductsqueryschema,
}=require('../validators/productschemas')
const {createproducts,
    bulkproducts,
    fetchallproducts,
    fetchproduct,
    upadteproduct,
    deleteproduct}=require('../controllers/productcontrollers')
const router=express.Router()
router.post('/products',auth,accessroles("seller","admin"),validate({body:productschema}),createproducts)
router.post('/bulkproducts',auth,accessroles("seller","admin"),validate({body:bulkproductschema}),bulkproducts)
router.get('/products',auth,validate({query:listproductsqueryschema}),fetchallproducts)
router.get('/product',auth,validate({query:fetchproductqueryschema}),fetchproduct)
router.patch('/product/:id',auth,accessroles("seller","admin"),validate({params:idparamschema,body:updateproductschema}),upadteproduct)
router.delete('/product/:id',auth,accessroles("seller","admin"),validate({params:idparamschema}),deleteproduct)
module.exports=router
