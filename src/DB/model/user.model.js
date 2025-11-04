import mongoose, { Schema } from "mongoose";

export const userGEnder = {
    male : "male",
    female : "female"
}

export const userRole = {
    user : "user",
    admin : "admin"
}

export const userProvider = {
    system : "system",
    google : "google"
}

const userSchema = new mongoose.Schema({
    name : {
        type : String,
        require : true,
        trim : true,
        minLength :2,
        maxLength :20
    },
    email:{
        type : String,
        require : true,
        unique : true,
        trim: true
    },
    password:{
        type : String,
        require : true,
    },
   CoverPhoto: {
        url : {type : String},
        publicId : {type : String}
    },
    ProfilePhoto: {
       url: { type: String },
       publicId: { type: String }
    },
    phone:{
        type : String,
        trim : true,
    },
    gender:{
        type : String,
        enum : Object.values.userGEnder,
        default : userGEnder.male
    },
    age:{
        type : Number,
        min : 18,
        max : 60
    },
    role:{
        type : String,
        enum : Object.values.userRole,
        default : userRole.user
    },
    confirmed:{
        type : Boolean,
        default : false
    },
    DB:{
        type : String,
        require : true
    },tokenVersion: {
        type: Number,
        default: 1
    },
      lastFailedAttempt: {
         type: Date
        },
      isLocked: {
         type: Boolean,
          default: false 
        },
    otp : String,
    otpExpiresAt: { type: Date } ,
    isDeleted : Boolean,
    deletedBy:{
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    provider:{
        type : String,
        enum : Object.values(userProvider),
        default : userProvider.system
    }
},

{
    timestamps : true
})

const userModel = mongoose.model.User || mongoose.model("User",userSchema)

export default userModel