import { customAlphabet, nanoid } from "nanoid";
import userModel, { userProvider, userRole } from "../../DB/model/user.model.js"
import { generateToken , verifyToken , Encrypt , Decrypt , HASH , Compar , eventEmitter} from "../../utils/index.js";
import revokeTokenModel from "../../DB/model/revoke-token.mode.js";
import {OAuth2Client}from 'google-auth-library';
import cloudinary from "../../utils/cloudinary/index.js";


//===============signup===============
export const signup = async(req,res,next)=>{

        const {name , email , password , phone , gender , age , DB } = req.body

        //multer and cloudinary


        //  const arrPaths = [];

        //  if (req?.files?.profile && req.files.profile[0]) {
        //    const { secure_url, public_id } = await cloudinary.uploader.upload(
        //      req.files.profile[0].path,
        //      { folder: "sarahaApp2/profile" }
        //    );
        //    arrPaths.push({ secure_url, public_id });
        //  }

        //  if (req?.files?.cover && req.files.cover[0]) {
        //    const { secure_url, public_id } = await cloudinary.uploader.upload(
        //      req.files.cover[0].path,
        //      { folder: "sarahaApp2/cover" }
        //    );
        //    arrPaths.push({ secure_url, public_id });
        //  }

        

           const profileUpload = await cloudinary.uploader.upload(
             req?.files?.profile[0].path,
             { folder: "sarahaApp2/profile" }
           );
           const { secure_url: profileUrl, public_id: profileId } = profileUpload;


           const coverUpload = await cloudinary.uploader.upload(
             req?.files?.cover[0].path,
             { folder: "sarahaApp2/cover" }
           );
           const { secure_url: coverUrl, public_id: coverId } = coverUpload;




        //check email
        if(await userModel.findOne({ email })){
            throw new Error("email already exist",{ cause : 400})
        }
        //hash password 
        const hash = await HASH({planText:password , SALT_ROUND  : process.env.SALT_ROUND })
        //encrypt phone
        const encryptedObj = await Encrypt({ planText: phone, cipherText: process.env.PHONE_ENCRYPT });
        const encrypt = encryptedObj.toString();
        //confirmEmail
        eventEmitter.emit("sendEmail" , {email} )
        

        const user = await userModel.create({
            name,
            email,
            password : hash,
            phone : encrypt,
            gender,
            age,
            DB,
            ProfilePhoto: {
              url: profileUrl,
              publicId: profileId},
            CoverPhoto: {
              url: coverUrl,
              publicId: coverId}})
              
              await user.save()
        return res.status(201).json({message : "done, user add success", user})

}

//===============confirmEmail===============

export const confirmEmail = async(req,res,next)=>{

    const { token } = req.params 
    if (!token) {
        throw new Error("token not exist",{ cause : 400})
    }
    const decoded = await verifyToken({payload:token, SIGNATURE  :process.env.SEND_EMAIL});
    const user = await userModel.findOne( {email : decoded.email , confirmed : false} );
    if (!user) {
        throw new Error("user not exist or already confirmed",{ cause : 400})
    }
    user.confirmed = true 
    await user.save()
     return res.status(200).json({ message: "Email confirmed successfully" })

}

//===============signin===============

export const signin = async(req,res,next)=>{

    const {email , password}=req.body
    const user = await userModel.findOne({ email , isDeleted: { $ne: true }  })
    //check email
    if(!user){
        throw new Error("Check your email or signup",{ cause : 400})
    }
    if (user.isLocked) {
      const lockDuration = 60 * 60 * 1000; 
    if (Date.now() - user.lastFailedAttempt.getTime() < lockDuration) {
           throw new Error("Account temporarily locked. Try again later", { cause: 400 });
        } else {
           user.isLocked = false;
           user.failedLoginAttempts = 0;
           await user.save();
        }
}
    //compare password
    const match = await Compar({planText : password ,  cipherText : user.password })
        if (!match) {
        user.failedLoginAttempts += 1;
        user.lastFailedAttempt = new Date();
    
       if (user.failedLoginAttempts >= 5) {
        user.isLocked = true;
        eventEmitter.emit("suspiciousLogin", { email });
       }
        await user.save();
        throw new Error("wrong password",{ cause : 400})
    }
    user.failedLoginAttempts = 0;
    user.isLocked = false;
    //access tokens
    const access_token = await generateToken({payload:{  id : user._id , email },
    signature:user.role == userRole.user ? process.env.ACCESS_TOKEN : process.env.ACCESS_TOKEN_ADMIN,
    option :{expiresIn : 60 * 60 , jwtid : nanoid()}});
    //refresh tokens
    const refresh_token = await generateToken({payload:{ id : user._id , email },
    signature:user.role == userRole.user ? process.env.REFRESH_TOKEN : process.env.REFRESH_TOKEN_ADMIN,
    option:{expiresIn :"1y" , jwtid : nanoid()}});

    return res.status(200).json({ message: "success", access_token, refresh_token })

}

//===============loginWithGmail===============
export const loginWithGmail = async(req,res,next)=>{

        const {idToken} = req.body

        
   const client = new OAuth2Client();
   async function verify() {
  const ticket = await client.verifyIdToken({
      idToken ,
      audience: process.env.WEB_CLIENT_ID, 
  });
  const payload = ticket.getPayload();
  return payload

}
  const {email , email_verified , picture , name} = await verify()

  let user = await userModel.findOne({email})
  if(!user){
    user = await userModel.create({
    email,
    name,
    confirmed : email_verified,
    provider : userProvider.google,
    image : picture,
    password :nanoid()
})
  }


  if(user.provider !== userProvider.google){
    throw new Error("please login on system")
  }

  //access tokens
    const access_token = await generateToken({payload:{  id : user._id , email },
    signature:user.role == userRole.user ? process.env.ACCESS_TOKEN : process.env.ACCESS_TOKEN_ADMIN,
    option :{expiresIn : 60 * 60 , jwtid : nanoid()}});
    //refresh tokens
    const refresh_token = await generateToken({payload:{ id : user._id , email },
    signature:user.role == userRole.user ? process.env.REFRESH_TOKEN : process.env.REFRESH_TOKEN_ADMIN,
    option:{expiresIn :"1y" , jwtid : nanoid()}});

return res.status(200).json({ message: "success", refresh_token , access_token })

}


//===============profile===============

export const profile = async(req,res,next)=>{

    var phone  = await Decrypt({planText:req.user.phone, cipherText :process.env.PHONE_ENCRYPT})
    req.user.phone = phone
     return res.status(200).json({ message: "welcome", user: req.user });

}

//===============profileData===============

export const profileData = async(req,res,next)=>{

    const {id} = req.params
    const user = await userModel.findById(id).select("age gender phone email email name DB")
    
        if (!user) {
            throw new Error("user not found")
        }
     return res.status(200).json({ message: "welcome", user });

}

//===============logOut===============

export const logOut = async(req,res,next)=>{

    const revokeToken = await revokeTokenModel.create({
        tokenId : req.decoded.jti,
        expireAt : req.decoded.exp
    })
    
     return res.status(200).json({ message: "done" , revokeToken});

}

 
//===============refreshToken===============

export const refreshToken = async(req,res,next)=>{

    const { authorization } = req.headers

    const [prefix , token] = authorization.split(" ") || []
    if (!prefix || !token) {
        throw new Error("token not exist",{ cause : 400})
    }

    let signature = ""

    if (prefix == process.env.USER_SIGNATURE) {
        signature = process.env.REFRESH_TOKEN
    } else if(prefix == process.env.ADMIN_SIGNATURE) {
        signature = process.env.REFRESH_TOKEN_ADMIN
    } else {
        throw new Error("signature not found",{ cause : 400})
    }

    const decoded = await verifyToken({payload:token, SIGNATURE :signature});

    const revoked = await revokeTokenModel.findOne({ tokenId: decoded.jti })
    if (revoked) {
        throw new Error("please log in again", { cause: 400 });
   }

   const user = await userModel.findById( decoded.id )
       if (!user) {
           throw new Error("user not exist",{ cause : 400})
       }

   //access tokens
    const access_token = await generateToken({payload:{  id : user._id  },
    signature:user.role == userRole.user ? process.env.ACCESS_TOKEN : process.env.ACCESS_TOKEN_ADMIN,
    option :{expiresIn : 60 * 60 , jwtid : nanoid()}});
    //refresh tokens
    const refresh_token = await generateToken({payload:{ id : user._id  },
    signature:user.role == userRole.user ? process.env.REFRESH_TOKEN : process.env.REFRESH_TOKEN_ADMIN,
    option:{expiresIn :"1y" , jwtid : nanoid()}});
    
     return res.status(200).json({ message: "welcome", access_token , refresh_token });

}

//===============UpdatePassword===============

export const UpdatePassword = async(req,res,next)=>{

    const {OldPassword , NewPassword} = req.body

    const samePassword = await Compar({planText : NewPassword , cipherText : req.user.password})

    if(samePassword){
        throw new Error("New password cannot be the same as the old one");
    }

    if(!await Compar({planText : OldPassword , cipherText : req.user.password })){
        throw new Error("old password wrong");
    }
    const hash = await HASH({planText : NewPassword })

    await revokeTokenModel.create({
        tokenId : req?.decoded?.jti,
        expireAt :req?.decoded?.jti
    })

    req.user.password = hash
    await req.user.save()

     return res.status(200).json({ message: "Password updated successfully", user:req.user });

}

//===============ForgetPassword===============

export const ForgetPassword = async(req,res,next)=>{

    const {email} = req.body

    const user = await userModel.findOne({ email })
    if (!user) {
        throw new Error("user not exist")
    }
        //send otp
           const otp = customAlphabet("0123456789" , 4)()
        //otp expire
           const expiresAt = new Date(Date.now() + 5 * 60 * 1000)
        //send email
           eventEmitter.emit("forgetPassword" , {email , otp})
        //hash otp   
           user.otp =await HASH({planText : otp})
           user.otpExpiresAt = expiresAt;
           await user.save()
     return res.status(200).json({ message: "OTP sent successfully"});

}

//===============resetPassword===============

export const resetPassword = async(req,res,next)=>{

    const {email , otp , NewPassword } = req.body

    const user = await userModel.findOne({ email , otp : {$exists:true} })
    if (!user) {
        throw new Error("user not exist")
    }

    if (!user.otpExpiresAt || new Date() > user.otpExpiresAt) {
    await userModel.updateOne({ email }, { $unset: { otp: "", otpExpiresAt: "" } });
    throw new Error("OTP expired, please request a new one");
  }

    const isSamePassword = await Compar({
       planText: NewPassword,
       cipherText: user.password,
  });
  if (isSamePassword) {
    throw new Error("new password cannot be the same as old password");
  }

  if (!await Compar({planText : otp , cipherText  : user.otp})) {
    throw new Error("invalidOtp")
    }

    const hash = await HASH({planText : NewPassword })

    await userModel.updateOne({ email },{
        password : hash ,
        $unset:{otp: "" , otpExpiresAt: ""}
    })
    
     eventEmitter.emit("passwordResetSuccess", { email });

     return res.status(200).json({ message: "Password reset successful"});

}

//===============updateProfile===============

export const updateProfile = async(req,res,next)=>{


    const {name , email , phone , gender , age , DB} = req.body

    if (name) req.user.name = name
    if (gender) req.user.gender = gender
    if (age) req.user.age = age
    if (DB) req.user.DB = DB

    if (phone) {
        const encryptedObj = await Encrypt({ planText: phone, cipherText: process.env.PHONE_ENCRYPT });
        req.user.phone = encryptedObj
    }
    if(email){
        const user = await userModel.findOne({email})
        if (user) {
            throw new Error("user already exist")
        }
        //confirmEmail
        eventEmitter.emit("sendEmail" , {email} )
        req.user.email = email
        req.user.confirmed = false
    }
    await req.user.save()
    return res.status(200).json({ message: "welcome", user: req.user });

}

//===============freeze===============

export const freeze = async(req,res,next)=>{


    const { id } = req.params
    if(id && req.user.role !== userRole.admin){
        throw new Error("you can not freeze this account")
    }

    const user =await userModel.updateOne({
        _id : id || req.user._id,
        isDeleted:{$exists : false}
    },
    {
       $set: { isDeleted: true, deletedBy: req.user._id },
       $inc: {__v : 1}
    },
)
    user.matchedCount ? res.status(200).json({ message: "success" }) : res.status(400).json({ message: "fail"}) ;
}

//===============unfreeze===============

export const unfreeze = async(req,res,next)=>{


    const { id } = req.params
    if(id && req.user.role !== userRole.admin){
        throw new Error("you can not unfreeze this account")
    }

    const user =await userModel.updateOne({
        _id : id || req.user._id,
        isDeleted:{$exists : true}
    },
    {
       $unset: { isDeleted: "", deletedBy: "" },
    },
    {
        $inc: {__v : 1}
    }
)
    user.matchedCount ? res.status(200).json({ message: "success" }) : res.status(400).json({ message: "fail"}) ;
}

//===============updateProfile===============

export const updateProfilePhoto = async (req, res, next) => {

  if (!req.file) {
    throw new Error("No file uploaded");
  }

  const user = await userModel.findById(req.user._id);
  if (!user) {
    throw new Error("User not found");
  }

  const oldPublicId = user?.ProfilePhoto?.publicId;

  const { secure_url, public_id } = await cloudinary.uploader.upload(
    req.file.path,
    { folder: "sarahaApp2/profile" }
  );

  if (!secure_url || !public_id) {
    throw new Error("Image upload failed");
  }

  const updatedUser = await userModel.findByIdAndUpdate(
    req.user._id,
    {
      ProfilePhoto: {
        url: secure_url,
        publicId: public_id,
      },
    },
    { new: true }
  );

  if (!updatedUser) {
    throw new Error("Failed to update profile photo");
  }

  if (oldPublicId) {
    await cloudinary.uploader.destroy(oldPublicId);
  }

  return res.status(200).json({
    message: "Profile photo updated",
    user: updatedUser,
  });
};

//===============updateCover===============

export const updateCoverPhoto = async (req, res, next) => {

  if (!req.file) {
    throw new Error("No file uploaded");
  }

  const user = await userModel.findById(req.user._id);
  if (!user) {
    throw new Error("User not found");
  }

  const oldPublicId = user?.CoverPhoto?.publicId;

  const { secure_url, public_id } = await cloudinary.uploader.upload(
    req.file.path,
    { folder: "sarahaApp2/cover" }
  );

  if (!secure_url || !public_id) {
    throw new Error("Image upload failed");
  }

  const updatedUser = await userModel.findByIdAndUpdate(
    req.user._id,
    {
      coverPhoto: {
        url: secure_url,
        publicId: public_id,
      },
    },
    { new: true }
  );

  if (!updatedUser) {
    throw new Error("Failed to update cover photo");
  }

  if (oldPublicId) {
    await cloudinary.uploader.destroy(oldPublicId);
  }

  return res.status(200).json({
    message: "cover photo updated",
    user: updatedUser,
  });
};

