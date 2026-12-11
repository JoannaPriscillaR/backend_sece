require('dotenv').config()
const app=require('./app')
const connection=require('./config/db')
const port=process.env.PORT || 3000

const required=['MONGODBURL','JWTSECRET']
const missing=required.filter((key)=>!process.env[key])
if(missing.length){
  console.error(`missing environment variables: ${missing.join(', ')}`)
  process.exit(1)
}

//connect to the db first, then start accepting requests
connection().then(()=>{
  app.listen(port,()=>{
    console.log(`server is running on ${port}`)
  })
})
