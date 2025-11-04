import bcrypt from "bcrypt"

export const Compar = async({planText , cipherText} = {})=>{
   return bcrypt.compareSync(planText, cipherText);
}

