const express=require('express')
let products=require('./products')
//s1-import the mongoose
const mongoose=require('mongoose')
let cors=require('cors')
const app=express();
const port=3000
  
let logger=(req,res,next)=>{
  console.log(req.method,Date.now(),"middleware passed")
  next();
}
//inbuilt middleware   whith converts json fromat in to our prefered

app.use(logger)
app.use(express.json())

app.use(cors())
//app.METHOD(PATH, HANDLER);

//s2-establish a connection between the server and the db
async function connection(){
  await mongoose.connect('mongodb://localhost:27017/SECEDB')
}

//S3-CREATE A SCHEMA
let productschema=new mongoose.Schema({
  title:{type:String,required:true},
  price:{type:Number,required:true},
  image:{type:String,required:true},
})

//s4-createv a model
let productmodel=mongoose.model('products',productschema)












app.get('/',(req,res)=>{
res.send("welcome")
})

app.get('/products',(req,res)=>{
    res.json(products)
})

//create a route where seller can post the products
app.post('/products',(req,res)=>{
const {id,title,price,image} =req.body
let newproduct={id,title,price,image}
products.push(newproduct)
res.json({msg:"product saved successfully"})
})


app.get('/products/:productid',(req,res)=>{
  let id=req.params.productid
  res.json(products[id-1])
})

//query parameters




app.listen(port,async ()=>{
    console.log(`server is running on ${port
    }`)

    connection();
    console.log("db is connected")

 let p= await productmodel.findByIdAndUpdate('6b0d00e46da357600d7c77eb',{price:})
    console.log(p)
});