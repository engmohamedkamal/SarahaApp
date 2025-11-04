import joi from "joi";
import { generalRules } from "../../utils/index.js";

export const CreateMessageSchema = {
    body: joi.object({
        userId : generalRules.id.required(),
        content : joi.string().min(1).max(250).required()
    }).required()

}

export const listOneMessageSchema = {
    params: joi.object({
        id : generalRules.id.required(),
    }).required()

}