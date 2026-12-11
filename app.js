const express=require('express')
const morgan=require('morgan')
const cors=require('cors')
const helmet=require('helmet')
const {limiter}=require('./middlewares/ratelimit')
const {notfound,globalerrors}=require('./middlewares/globalcatches')

//routes
const productrouter=require('./routes/productroutes')
const userrouter=require('./routes/userroutes')

const app=express();

app.use(helmet())
app.use(cors())
app.use(limiter)
app.use(express.json({limit:'100kb'}))
if(process.env.NODE_ENV!=='test') app.use(morgan('combined'))

app.get('/health',(req,res)=>{
  res.json({msg:"server is active 🟢"})
})
app.use('/api',userrouter)
app.use('/',productrouter)

//must be registered AFTER all routes
app.use(notfound)
app.use(globalerrors)

module.exports=app
