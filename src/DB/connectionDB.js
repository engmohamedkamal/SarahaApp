import mongoose from "mongoose";

const checkConnectionDb = async()=>{
    await mongoose.connect(process.env.BD_URL_ONLINE)
    try{
        console.log("✅ Database connected successfully");
    }
    catch(error){
        console.log("❌ Database connection failed:");
    }
}

export default checkConnectionDb

