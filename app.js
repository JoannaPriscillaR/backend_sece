const express=require('express')
const morgan=require('morgan')
const cors=require('cors')
require('dotenv').config()
const helmet=require('helmet')
const limiter=require('./middlewares/ratelimit')
let globalerrors=require('./middlewares/globalcatches')
const compression=require('compression')
const app=express();

//routes
let productrouter=require('./routes/productroutes')
let userrouter=require('./routes/userroutes')

app.use(express.json())
if(process.env.NODE_ENV!=='test') app.use(morgan('combined'))
app.use(cors())
app.use(limiter)
app.use(helmet())
app.use(compression())
app.get('/health',(req,res)=>{
res.json({msg:"server is active 🟢"})
})
app.use('/',productrouter)
app.use('/api',userrouter)
app.use(globalerrors)

module.exports=app
