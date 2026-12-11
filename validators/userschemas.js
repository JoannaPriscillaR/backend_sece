const {z}=require('zod')

const signupschema=z.object({
  username:z.string().trim()
    .min(3,'username must be at least 3 characters')
    .max(30,'username must be at most 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/,'username can only contain letters, numbers and _'),
  email:z.string().trim().toLowerCase().pipe(z.email('invalid email')),
  password:z.string()
    .min(8,'password must be at least 8 characters')
    .max(72,'password must be at most 72 characters') //bcrypt ignores bytes after 72
    .regex(/[a-z]/,'password must contain a lowercase letter')
    .regex(/[A-Z]/,'password must contain an uppercase letter')
    .regex(/[0-9]/,'password must contain a number'),
  //admin accounts must not be self-registered
  role:z.enum(['seller','buyer'],'role must be seller or buyer'),
})

const signinschema=z.object({
  email:z.string().trim().toLowerCase().pipe(z.email('invalid email')),
  password:z.string().min(1,'password is required').max(72),
})

module.exports={signupschema,signinschema}
