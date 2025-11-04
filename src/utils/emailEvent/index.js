import { generateToken } from "../token/generateToken.js";
import { EventEmitter } from "events";
import { sendEmail } from "../../service/sendEmail.js";

export const eventEmitter = new EventEmitter()

eventEmitter.on("sendEmail" , async(data)=>{
     const { email } = data
    const token = await generateToken({payload : { email } , signature : process.env.SEND_EMAIL , option : {expiresIn: 60 * 3 }})
            const link = `http://localhost:3000/users/confirmEmail/${token}`
            const isSend = await sendEmail({to : email , html : `<a href="${link}">Confirm Email</a>`})
            if (!isSend) {
                throw new Error("fail to send email",{ cause : 400})
            }
})


eventEmitter.on("forgetPassword" , async(data)=>{
     const { email , otp } = data
   
            //send otp
            const isSend = await sendEmail({to : email , subject : "forget Password", html : `<h1>otp:${otp}</h1>`})
            if (!isSend) {
                throw new Error("fail to send otp",{ cause : 400})
            }
})


eventEmitter.on("passwordResetSuccess" , async(data)=>{
     const { email , otp } = data
   
            //send otp
            const isSend = await sendEmail({to : email , subject : "Success", html : `<h1>password Reset Success</h1>`})
            if (!isSend) {
                throw new Error("fail to send otp",{ cause : 400})
            }
})


eventEmitter.on("suspiciousLogin", ({ email }) => {
  sendEmail({
    to: email,
    subject: "🚨Failed login attempts",
    html: `<h1>There have been 5 failed attempts to log in to your account.If it's not you, it's best to set a new password immediately.</h1>`  ,
  });
});


