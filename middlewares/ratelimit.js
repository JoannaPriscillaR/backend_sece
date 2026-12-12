const {rateLimit}=require('express-rate-limit')

//general limit for every route
const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, 
	limit: 3000, 
	standardHeaders: 'draft-8', 
	ipv6Subnet: 56,
})

//stricter limit for login/register to slow down brute-force attacks
const authlimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	limit: 20,
	standardHeaders: 'draft-8',
	legacyHeaders: false,
	ipv6Subnet: 56,
	message: {msg:"too many attempts, try again later"},
})

module.exports={limiter,authlimiter}
