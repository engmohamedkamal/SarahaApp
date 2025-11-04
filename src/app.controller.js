import checkConnectionDb from "./DB/connectionDB.js"
import messageRouter from "./modules/messages/messages.controller.js"
import uerRouter from "./modules/users/use.controller.js"
import cors from "cors"
import morgan from "morgan"
import { rateLimit } from 'express-rate-limit'
import helmet from "helmet";


var whitelist = [process.env.FRONT_ORIGIN_URL,undefined]
var corsOptions = {
  origin: function (origin, callback) {
    if (whitelist.indexOf(origin) !== -1) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  }
}

const limiter = rateLimit({
	windowMs: 15 *60 * 1000, 
	limit: 100, 
	standardHeaders: 'draft-8', 
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
	ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
	// store: ... , // Redis, Memcached, etc. See below.
  skipSuccessfulRequests : true,
  message: {
     status: "error",
     code: 429,
     error: "Rate limit exceeded",
     message: "You have sent too many requests. Please wait a few minutes before trying again."
}
})

const bootstrap = async(app,express)=>{
    app.use(cors(corsOptions))
    app.use(morgan("dev"))
    app.use(limiter)
    app.use(helmet());
    app.use(express.json())
    app.get("/",(req,res)=> res.status(200).json({message:"welcome on my app"}))
    app.use("/users",uerRouter)
    app.use("/message",messageRouter)
    app.use("/uploads" ,express.static("uploads"))


    await checkConnectionDb()
    
    app.use("{/demo}",(req,res,next)=>{
        return res.status(404).json({message:`url not found ${req.originalUrl}`})

    })
    app.use((err, req, res, next) => {
       console.error(err.stack)
       res.status(err["cause"]|| 500).json({message : err.message,stack : err.stack, error : err})
    })
}
export default bootstrap