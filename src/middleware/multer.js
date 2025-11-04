import multer from "multer"
import fs from "fs"


export const allowedExtensions = {
    image: ["image/png", "image/jpeg"],
    video: ["video/mp4"],
};

export const MulterLocal = ({customPath = "generals" , customExtension = []} = {} )=>{

  const fullPath = `uploads/${customPath}`
  if(!fs.existsSync(fullPath)){
    fs.mkdirSync(fullPath, {recursive : true})
  }


    const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null,fullPath)
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, uniqueSuffix + "-" +file.originalname)
  }
})

//file filter
function fileFilter (req, file, cb) {

if(!customExtension.includes(file.mimetype)){ 
  cb(new Error('invalidFile'))
}else{
  cb(null, true)
}
}
const upload = multer({ storage , fileFilter })
return upload
} 


export const MulterHost = ({ customExtension = []} = {} )=>{
    const storage = multer.diskStorage({ })
//file filter
function fileFilter (req, file, cb) {

if(!customExtension.includes(file.mimetype)){ 
  cb(new Error('invalidFile'))
}else{
  cb(null, true)
}
}
const upload = multer({ storage , fileFilter })
return upload
} 