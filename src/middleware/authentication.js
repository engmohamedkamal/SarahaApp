import revokeTokenModel from "../DB/model/revoke-token.mode.js";
import userModel from "../DB/model/user.model.js";
import { verifyToken } from "../utils/token/verifyToken.js";

export const authentication = async(req,res,next)=>{

    const { authorization } = req.headers

    const [prefix , token] = authorization.split(" ") || []
    if (!prefix || !token) {
        throw new Error("token not exist",{ cause : 400})
    }

    let signature = ""

    if (prefix == process.env.USER_SIGNATURE) {
        signature = process.env.ACCESS_TOKEN
    } else if(prefix == process.env.ADMIN_SIGNATURE) {
        signature = process.env.ACCESS_TOKEN_ADMIN
    } else {
        throw new Error("signature not found",{ cause : 400})
    }

    const decoded = await verifyToken({payload:token, SIGNATURE :signature});

    const revoked = await revokeTokenModel.findOne({ tokenId: decoded.jti })
    if (revoked) {
        throw new Error("please log in again", { cause: 400 });
   }

    const user = await userModel.findById( decoded.id ).select("-Password");
    if (!user) {
        throw new Error("user not exist",{ cause : 400})
    }
    req.user = user
    req.decoded = decoded

    next()


}