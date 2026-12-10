const app=require('./app')
const connection=require('./config/db')
const port=process.env.PORT || 2000

app.listen(port,()=>{
  console.log(`server is running on ${port}`)
connection();
})
