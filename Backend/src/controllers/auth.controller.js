import jwt from "jsonwebtoken"
export const login = (req,res) =>{

    console.log("Inside login");

    const {email , password} = req.body;

    if(email === "test@gmail.com" && password === "password123"){

        const accessToken = jwt.sign(
            {userId : 12345 , name : " Sankalp" , branch : "CSE", yograd : 2025},
            process.env.ACCESS_TOKEN_SECRET,
            {expiresIn : "1m"}
        )

          const refreshToken = jwt.sign(
            { userId: 12345 },
            process.env.REFRESH_TOKEN_SECRET,
            { expiresIn: "2m" }
        )

        return res.status(200).json({
            success : true,
            accessToken,
            refreshToken
        })


    }else{
        return res.json({
            success : false,
            message : "Invalid credentials"
        })
    }
}
