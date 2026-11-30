const express=require('express')
const morgan=require('morgan')
const cors=require('cors')
const connection=require('./config/db')
const product=require('./models/productmodels')
const limiter=require('./middlewares/ratelimit')
const app=express();
const port=3000

app.use(express.json())
app.use(morgan('combined'))
app.use(cors())
app.use(limiter)

app.get('/health',(req,res)=>{
res.json({msg:"server is active 🟢"})
})

app.post('/products',async (req,res)=>{
try {
  await product.create(req.body)
  res.status(200).json({msg:"product saved"})
} catch (error) {
    res.json({msg:error.message})
}
})

app.post('/bulkproducts',async (req,res)=>{
try {
  await product.insertMany(req.body)
  res.status(201).json({msg:"product saved"})
} catch (error) {
    res.json({msg:error.message})
}
})

app.get('/products',async (req,res)=>{
try {
    let productslimit=req.query.maxlimit
  let fetchedproducts=await product.find().limit(productslimit);
  res.status(200).json(fetchedproducts)
} catch (error) {
    res.json({msg:error.message})
}
})

app.get('/product',async (req,res)=>{
try {
    let productid=req.query.pid
  await product.findOne({id:productid})
} catch (error) {
    res.json({msg:error.message})
}
})

app.delete('/product/:id',async (req,res)=>{
try {
  let proid=req.params.id
 await product.findByIdAndDelete(proid);
  res.json({msg:"product is delted succesfully"})
} catch (error) {
    res.json({msg:error.message})
}
})

app.patch('/product/:id',async (req,res)=>{
try {
 let prodid=req.params.id
 await product.findByIdAndUpdate(prodid,req.body)
   res.json({msg:"product updated succesfully"})
} catch (error) {
    res.json({msg:error.message})
}
})





app.listen(port,()=>{
  console.log(`server is running on ${port}`)
connection();
})