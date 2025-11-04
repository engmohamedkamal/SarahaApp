import CryptoJS from "crypto-js";

export const Decrypt = async({planText , cipherText =  process.env.PHONE_ENCRYPT }={})=>{
    return CryptoJS.AES.decrypt(planText, cipherText).toString(CryptoJS.enc.Utf8);
}

