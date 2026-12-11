jest.mock('../models/productmodels',()=>({
  create:jest.fn(),
  insertMany:jest.fn(),
  find:jest.fn(),
  findById:jest.fn(),
  findOneAndUpdate:jest.fn(),
  findOneAndDelete:jest.fn(),
}))
const product=require('../models/productmodels')
const {
  createproducts,
  bulkproducts,
  fetchallproducts,
  fetchproduct,
  upadteproduct,
  deleteproduct,
}=require('../controllers/productcontrollers')
const {mockres,SELLER_ID,PRODUCT_ID}=require('./helpers')

const seller={sub:SELLER_ID,role:'seller'}
const admin={sub:'64b7f0c2a1b2c3d4e5f600aa',role:'admin'}
const body={title:'Phone',price:999,image:'img.png'}

describe('createproducts',()=>{
  test('saves the product with sellerId from the token and returns 201',async ()=>{
    product.create.mockResolvedValue({_id:PRODUCT_ID,...body,sellerId:SELLER_ID})
    const res=mockres()
    await createproducts({body,user:seller},res)
    expect(product.create).toHaveBeenCalledWith({...body,sellerId:SELLER_ID})
    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({msg:"product saved"}))
  })

  test('propagates db errors to the global error handler',async ()=>{
    product.create.mockRejectedValue(new Error('db down'))
    await expect(createproducts({body,user:seller},mockres())).rejects.toThrow('db down')
  })
})

describe('bulkproducts',()=>{
  test('stamps every product with the seller id and returns the count',async ()=>{
    product.insertMany.mockResolvedValue([{},{}])
    const res=mockres()
    await bulkproducts({body:[body,body],user:seller},res)
    expect(product.insertMany).toHaveBeenCalledWith([
      {...body,sellerId:SELLER_ID},
      {...body,sellerId:SELLER_ID},
    ])
    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith({msg:"products saved",count:2})
  })
})

describe('fetchallproducts',()=>{
  test('applies the validated limit',async ()=>{
    const limit=jest.fn().mockResolvedValue([body])
    product.find.mockReturnValue({limit})
    const res=mockres()
    await fetchallproducts({query:{maxlimit:5}},res)
    expect(limit).toHaveBeenCalledWith(5)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith([body])
  })
})

describe('fetchproduct',()=>{
  test('returns the product (previously the request hung with no response)',async ()=>{
    product.findById.mockResolvedValue({_id:PRODUCT_ID,...body})
    const res=mockres()
    await fetchproduct({query:{pid:PRODUCT_ID}},res)
    expect(product.findById).toHaveBeenCalledWith(PRODUCT_ID)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({_id:PRODUCT_ID,...body})
  })

  test('returns 404 when not found',async ()=>{
    product.findById.mockResolvedValue(null)
    const res=mockres()
    await fetchproduct({query:{pid:PRODUCT_ID}},res)
    expect(res.status).toHaveBeenCalledWith(404)
    expect(res.json).toHaveBeenCalledWith({msg:"product not found"})
  })
})

describe('upadteproduct',()=>{
  test('a seller can only update their own product',async ()=>{
    product.findOneAndUpdate.mockResolvedValue({_id:PRODUCT_ID,...body,price:10})
    const res=mockres()
    await upadteproduct({params:{id:PRODUCT_ID},body:{price:10},user:seller},res)
    expect(product.findOneAndUpdate).toHaveBeenCalledWith(
      {_id:PRODUCT_ID,sellerId:SELLER_ID},
      {price:10},
      {returnDocument:'after',runValidators:true}
    )
    expect(res.status).toHaveBeenCalledWith(200)
  })

  test('an admin can update any product',async ()=>{
    product.findOneAndUpdate.mockResolvedValue({_id:PRODUCT_ID})
    await upadteproduct({params:{id:PRODUCT_ID},body:{price:10},user:admin},mockres())
    expect(product.findOneAndUpdate.mock.calls[0][0]).toEqual({_id:PRODUCT_ID})
  })

  test('returns 404 when the product does not exist or belongs to someone else',async ()=>{
    product.findOneAndUpdate.mockResolvedValue(null)
    const res=mockres()
    await upadteproduct({params:{id:PRODUCT_ID},body:{price:10},user:seller},res)
    expect(res.status).toHaveBeenCalledWith(404)
  })
})

describe('deleteproduct',()=>{
  test('a seller deletes only their own product',async ()=>{
    product.findOneAndDelete.mockResolvedValue({_id:PRODUCT_ID})
    const res=mockres()
    await deleteproduct({params:{id:PRODUCT_ID},user:seller},res)
    expect(product.findOneAndDelete).toHaveBeenCalledWith({_id:PRODUCT_ID,sellerId:SELLER_ID})
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({msg:"product deleted successfully"})
  })

  test('an admin can delete any product',async ()=>{
    product.findOneAndDelete.mockResolvedValue({_id:PRODUCT_ID})
    await deleteproduct({params:{id:PRODUCT_ID},user:admin},mockres())
    expect(product.findOneAndDelete).toHaveBeenCalledWith({_id:PRODUCT_ID})
  })

  test('returns 404 when nothing was deleted',async ()=>{
    product.findOneAndDelete.mockResolvedValue(null)
    const res=mockres()
    await deleteproduct({params:{id:PRODUCT_ID},user:seller},res)
    expect(res.status).toHaveBeenCalledWith(404)
  })
})
