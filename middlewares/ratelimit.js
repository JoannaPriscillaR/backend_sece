const {rateLimit}=require('express-rate-limit')

//general limit for every route
const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	limit: 3000, // Limit each IP to 3000 requests per 15 minutes
	standardHeaders: 'draft-8', // combined `RateLimit` header
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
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
