import jwt from "jsonwebtoken"
export const verifyAccessToken = (req,res,next)=>{

    console.log("inside verify access token middleware")

    const authHeader = req.headers.authorization

    if(!authHeader){
        return res.status(400).json({
            message : "Request does not have an authorization property in its headers"
        })
    }

    const accessToken = authHeader.split(" ")[1];

    console.log(accessToken);

    if(!accessToken){
          return res.status(400).json({
            message : "Access Token is missing " 
        })
    }

    try {
        const decoded = jwt.verify(accessToken,process.env.ACCESS_TOKEN_SECRET);

        req.user = decoded;

        next();

    }catch(err){
        console.log(err.message);
          return res.status(400).json({
            message : "Access Token is invalid or expired " 
        })
    }


}