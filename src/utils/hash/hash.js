import bcrypt from "bcrypt"

export const HASH = async({planText , SALT_ROUND = process.env.SALT_ROUND} = {})=>{
   return bcrypt.hashSync(planText, +SALT_ROUND);
}