
export const getProfile = (req,res)=>{

    //   {userId : 12345 , name : " Sankalp" , branch : "CSE", yograd : 2025},
    const {userId , name ,branch , yograd} = req.user;
    return res.status(200).json({
        success: true,
        message : "Welcome to Profile" , 
        userId , name , branch , yograd
    })
}