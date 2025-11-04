import joi from "joi"
import { Types } from "mongoose"


export const customId = (value, helper) => {
    const data = Types.ObjectId.isValid(value)
    return data ? value : helper.message("InValid Id")
}

export const generalRules = {
    id: joi.string().custom(customId),
    email: joi.string().email({ tlds: { allow: true }, minDomainSegments: 2 }),
    password: joi.string().pattern(
      new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$')
    )
    .message(
      "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character."
    ),
    headers: joi.object({
        authorization: joi.string(),
        host: joi.string(),
        "accept-encoding": joi.string(),
        "content-type": joi.string(),
        "content-length": joi.string(),
        "connection": joi.string(),
        "user-agent": joi.string(),
        "accept": joi.string(),
        "cache-control": joi.string(),
        "postman-token": joi.string(),
    }),
  file: joi.object({
    size: joi.number().positive().required(),
    path: joi.string().required(),
    filename: joi.string().required(),
    destination: joi.string().required(),
    mimetype: joi.string().required(),
    encoding: joi.string().required(),
    originalname: joi.string().required(),
    fieldname: joi.string().required(),
  }).messages({
    "any.required": "file is required",
  }),
}

