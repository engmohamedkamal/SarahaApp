import { Router } from "express";
import * as MS from "./messages.service.js"
import * as MV from "./messages.validation.js"
import { validation } from "../../middleware/validation.js";
import { authentication } from "../../middleware/authentication.js";
const messageRouter = Router()


messageRouter.post("/send",validation(MV.CreateMessageSchema),MS.createMessage)
messageRouter.get("/",authentication,MS.listMessage)
messageRouter.get("/:id",authentication,validation(MV.listOneMessageSchema),MS.listOneMessage)




export default messageRouter