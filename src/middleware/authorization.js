
export const authorization = (accessRoles = [] )=>{

    return (req,res,next)=>{
        if (!accessRoles.includes(req?.user?.role)) {
            return res.status(401).json({ message: "user not authorized" })
        }
        return next()
    }
}