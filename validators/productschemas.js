const {z}=require('zod')

const objectid=z.string().regex(/^[a-f\d]{24}$/i,'invalid id')

//sellerId is intentionally NOT accepted from the client, it comes from the token
const productschema=z.object({
  title:z.string().trim().min(1,'title is required').max(200),
  price:z.number('price must be a number').nonnegative('price cannot be negative'),
  image:z.string().trim().min(1,'image is required').max(2048),
})

const bulkproductschema=z.array(productschema)
  .min(1,'at least one product is required')
  .max(100,'at most 100 products at once')

//strict: reject unknown fields such as sellerId; require at least one field
const updateproductschema=productschema.partial().strict()
  .refine((data)=>Object.keys(data).length>0,'at least one field is required')

const idparamschema=z.object({id:objectid})

const fetchproductqueryschema=z.object({pid:objectid})

const listproductsqueryschema=z.object({
  maxlimit:z.coerce.number().int().min(1).max(100).default(20),
})

module.exports={
  productschema,
  bulkproductschema,
  updateproductschema,
  idparamschema,
  fetchproductqueryschema,
  listproductsqueryschema,
}
