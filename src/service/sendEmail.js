import nodemailer from "nodemailer";

export const sendEmail = async({html , subject , to})=>{


const transporter = nodemailer.createTransport({
  service : "gmail",
  auth: {
    user: "mo7amedkamal3wad@gmail.com",
    pass: "yviseirbknxhotng"
  },
});

  const info = await transporter.sendMail({
    from: '"Customer service" <mo7amedkamal3wad@gmail.com>',
    to: to || "mohamedkamalawad7407@gmail.com",
    subject: subject || "Hello ✔",
    html: html || "<b>Hello world?</b>", 
  });

  if (info.accepted.length>0) {
    return true
  }else{
    return false
  }
};



