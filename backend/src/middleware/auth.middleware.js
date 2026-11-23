const User = require("../models/user.model")
const jwt = require("jsonwebtoken")
const {promisify} = require("util")
const jwtVerify = promisify(jwt.verify)
const catchAsync = require("../utils/catchAsync")
const AppError = require("../utils/AppError")

exports.protect = catchAsync(async(req,res,next)=>{
    let token;
    if(req.headers.authorization && req.headers.authorization.startsWith("Bearer")){
        token = req.headers.authorization.split(" ")[1]
    }
    if(!token){
        return next(new AppError("You are not logged in!",401))
    }
    const decoded = await jwtVerify(token,process.env.JWT_SECRET)
    const user = await User.findById(decoded.id)
    if(!user){
        return next(new AppError("User not found or no longer exists",401))
    }
    if(user.isActive === false){
        return next(new AppError("Your account has been deactivated. Please contact support.",401))
    }
    req.user = user
    next()
});
exports.restrictTo = (...roles)=>{
    return (req,res,next)=>{
        if(!roles.includes(req.user.role)){
            return next(new AppError("You do not have permission to perform this action",403))
        }
        next()
    }
}