import mongoose , {Schema} from "mongoose";

const messageSchema = new mongoose.Schema({

    content : {
        type : String,
        require : true,
        minLength : 1,
        maxLength : 200,
    },
    userId:{
        type: Schema.Types.ObjectId,
        ref: "User",
        require : true
    }

} , {
    timestamps : true
})

const messageModel = mongoose.model.message || mongoose.model("message",messageSchema) 

export default messageModel