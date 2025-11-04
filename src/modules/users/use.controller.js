import { Router } from "express";
import * as US from "./user.service.js";
import { authentication } from "../../middleware/authentication.js";
import { validation } from "../../middleware/validation.js";
import * as UV from "./user.validation.js";
import { userRole } from "../../DB/model/user.model.js";
import { authorization } from "../../middleware/authorization.js";
import { allowedExtensions, MulterHost } from "../../middleware/multer.js";

const uerRouter = Router()

//api
uerRouter.post("/signup",
    MulterHost({customPath : "users" ,
         customExtension:allowedExtensions.image}).
         fields([
            {name : "profile" , maxCount : 1},
            {name : "cover" , maxCount : 1}
        ])
         ,validation(UV.signUpSchema),
         US.signup)


uerRouter.patch("/updateProfilePhoto",
    authentication,
    MulterHost({customPath : "users" ,
         customExtension:allowedExtensions.image}).
         single("profile")
         ,validation(UV.updateProfilePhotoSchema),
         US.updateProfilePhoto)


uerRouter.patch("/updateCoverPhoto",
    authentication,
    MulterHost({customPath : "users" ,
         customExtension:allowedExtensions.image}).
         single("cover")
         ,validation(UV.updateCoverPhotoSchema),
         US.updateCoverPhoto)


uerRouter.get("/confirmEmail/:token",US.confirmEmail)
uerRouter.post("/signin",validation(UV.signinSchema),US.signin)
uerRouter.post("/loginWithGmail",US.loginWithGmail)
uerRouter.get("/profile", authentication, authorization(userRole.user) ,US.profile)
uerRouter.get("/profile/:id",US.profileData)
uerRouter.patch("/UpdatePassword", authentication, validation(UV.UpdatePasswordSchema) ,US.UpdatePassword)
uerRouter.post("/logOut",authentication,US.logOut)
uerRouter.post("/refreshToken",US.refreshToken)
uerRouter.patch("/ForgetPassword",validation(UV.ForgetPasswordSchema),US.ForgetPassword)
uerRouter.patch("/resetPassword",validation(UV.resetPasswordSchema),US.resetPassword)
uerRouter.patch("/updateProfile", authentication, validation(UV.updateProfileSchema) ,US.updateProfile)
uerRouter.delete("/freeze/{:id}", authentication, validation(UV.freezeSchema) ,US.freeze)
uerRouter.delete("/unfreeze/{:id}", authentication, validation(UV.unfreezeSchema) ,US.unfreeze)



export default uerRouter