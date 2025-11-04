import path from "path"
import dotenv from "dotenv"
dotenv.config({ })
import express from 'express'
import bootstrap from './src/app.controller.js'
const app = express()
const port = process.env.PORT || 5000

bootstrap(app,express)
app.listen(port, () => console.log(`✅ Server running on http://localhost:${port}`))

// process.on("unhandledRejection", (reason) => {
//   console.error("Unhandled Rejection:", reason);
// });
// process.on("uncaughtException", (err) => {
//   console.error("Uncaught Exception:", err);
//   process.exit(1); 
// });