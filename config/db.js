const mongoose=require('mongoose')
let dns=require('dns')
dns.setServers(['8.8.8.8','8.8.4.4'])
let connection=async()=>{
    try {
          await mongoose.connect(process.env.MONGODBURL)
          console.log("db connected")
    } catch (error) {
        console.log(error.message)
        process.exit(0)
    }
}

module.exports=connection