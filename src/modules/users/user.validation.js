import joi from "joi";
import { userGEnder } from "../../DB/model/user.model.js";
import { generalRules } from "../../utils/generalRouls/index.js";

 export const signUpSchema = {
 body: joi.object({
        name: joi.string().min(3).max(50).required(),
        email: generalRules.email.required(),
        password:generalRules.password.required(),
        cPassword: joi.string().valid(joi.ref("password")).required(),
        gender: joi.string().valid(userGEnder.male, userGEnder.female).required(),
        age: joi.number().min(18).max(60).required(),
        phone: joi.string().required(),
        DB: joi.date().less("now").required(),
    }
    
).required(),

    files: joi.object(
        {
            cover :joi.array().items(generalRules.file.required().required()),
            profile :joi.array().items(generalRules.file.required().required())
        }
    ).required()};


 export const updateProfilePhotoSchema = {
    file: generalRules.file.required() 
};

export const updateCoverPhotoSchema = {
    file: generalRules.file.required() 
};
    
 export const signinSchema = {
 body: joi.object({
        email: generalRules.email.required(),
        password:generalRules.password.required(),
    }
    
).required(),
   }

   
export const UpdatePasswordSchema = {
 body: joi.object({
        NewPassword:generalRules.password.required(),
        OldPassword:generalRules.password.required(),
        cPassword: joi.string().valid(joi.ref("NewPassword")).required(),
    }
).required(),
   }

   



export const ForgetPasswordSchema = {
 body: joi.object({
        email: generalRules.email.required(),
    }
).required(),
   }

   export const resetPasswordSchema = {
 body: joi.object({
        email: generalRules.email.required(),
        otp: joi.string().length(4).required(),
        NewPassword:generalRules.password.required(),
        cPassword: joi.string().valid(joi.ref("NewPassword")).required()
    }
).required(),
   }

   export const updateProfileSchema = {
 body: joi.object({
        name: joi.string().min(3).max(50),
        email: generalRules.email,
        gender: joi.string().valid(userGEnder.male, userGEnder.female),
        age: joi.number().min(18).max(60),
        phone: joi.string(),
        DB: joi.date().less("now")

    } 
)
   }

    export const freezeSchema = {
 params: joi.object({
        id : generalRules.id
    }
)
   }

   export const unfreezeSchema = freezeSchema