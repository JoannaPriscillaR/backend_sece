//s1-if the middleware calls the next function passes the request
//to the next
//s2-if role is decided if u take other role to be precise
//if the access denied check
//retruns 403??
//returns  json messsage {msg:"ACcess denied"}
let accessroles=require('../middlewares/authorization')
const {mockres}=require('./helpers')

describe('auth tests',()=>{
    test('in auth middleware next dunctio is calling?',()=>{
   //ARRANGE
   let req={user:{role:"admin"}}
   let res={}
   let next=jest.fn()
   //act
   accessroles("admin")(req,res,next)
   //assert
   expect(next).toHaveBeenCalled()

    })

    test('if access denied will it return 403 or message??',()=>{
       //arrange
       let req={user:{role:"buyer"}}
       let res={
           status:jest.fn().mockReturnThis(),
           json:jest.fn()
       }
       let next=jest.fn()
       //act
       accessroles("admin","seller")(req,res,next)
       //assert
       expect(res.status).toHaveBeenCalledWith(403)
       expect(res.json).toHaveBeenCalledWith({msg:"Access Denied"})
       expect(next).not.toHaveBeenCalled()
    })

    test.each(['seller','admin'])('allows %s when several roles are permitted',(role)=>{
       let req={user:{role}}
       let res=mockres()
       let next=jest.fn()
       accessroles("seller","admin")(req,res,next)
       expect(next).toHaveBeenCalledTimes(1)
       expect(res.status).not.toHaveBeenCalled()
    })

    test('returns 401 (not a crash) when auth middleware did not set req.user',()=>{
       let req={}
       let res=mockres()
       let next=jest.fn()
       accessroles("admin")(req,res,next)
       expect(res.status).toHaveBeenCalledWith(401)
       expect(res.json).toHaveBeenCalledWith({msg:"authentication required"})
       expect(next).not.toHaveBeenCalled()
    })

    test('denies a user with no role',()=>{
       let req={user:{}}
       let res=mockres()
       let next=jest.fn()
       accessroles("admin")(req,res,next)
       expect(res.status).toHaveBeenCalledWith(403)
       expect(next).not.toHaveBeenCalled()
    })

    test('denies everyone when no roles are configured',()=>{
       let req={user:{role:"admin"}}
       let res=mockres()
       let next=jest.fn()
       accessroles()(req,res,next)
       expect(res.status).toHaveBeenCalledWith(403)
       expect(next).not.toHaveBeenCalled()
    })
})
