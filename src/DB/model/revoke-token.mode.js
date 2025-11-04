import mongoose from "mongoose";

const RevokeToken = new mongoose.Schema({
    tokenId : {
        type : String,
        require : true,
    },
    expireAt:{
       type : String,
       require : true,
    }
} , {
    timestamps : true
})

const revokeTokenModel = mongoose.model.RevokeToken || mongoose.model("RevokeToken",RevokeToken) 

export default revokeTokenModel