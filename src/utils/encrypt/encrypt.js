import CryptoJS from "crypto-js";

export const Encrypt = async({planText , cipherText =  process.env.PHONE_ENCRYPT }={})=>{
   return CryptoJS.AES.encrypt(planText, cipherText);
}