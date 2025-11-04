import messageModel from "../../DB/model/message.model.js"
import userModel from "../../DB/model/user.model.js"


//===============create message===============

export const createMessage = async(req , res , next)=>{

    const {userId , content} =req.body

    
    if(!await userModel.findOne({_id : userId , isLocked : false})){
        throw new Error("user not found")
    }

    const message = await messageModel.create({userId , content})

    return res.status(201).json({message:"created success" , message})

}

//===============list message===============

export const listMessage = async(req , res , next)=>{

    const messages = await messageModel.find({userId:req?.user?._id}).populate([
        {
            path: "userId",
            select: "name"
        }
    ])

    return res.status(201).json({message:"success" , messages})
}

//===============list one message===============

export const listOneMessage = async(req , res , next)=>{

    const { id } = req.params

    const message = await messageModel.findOne({userId:req?.user?._id , _id : id})

    return res.status(201).json({message:"success" , message})
}