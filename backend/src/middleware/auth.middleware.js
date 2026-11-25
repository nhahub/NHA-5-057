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

/**
 * Optional authentication for public reads that have staff-specific views.
 * Invalid, expired, missing, or deactivated credentials intentionally behave
 * as an anonymous request and never interrupt the public response.
 */
exports.optionalAuth = async (req, res, next) => {
    const authorization = req.headers?.authorization;
    const token = authorization && authorization.startsWith("Bearer ")
        ? authorization.slice(7).trim()
        : null;

    if (!token) return next();

    try {
        const decoded = await jwtVerify(token, process.env.JWT_SECRET);
        if (!decoded?.id) return next();

        const user = await User.findById(decoded.id).select("_id role isActive");
        if (!user || user.isActive === false) return next();

        const id = String(user._id || user.id);
        req.user = { _id: user._id || id, id, role: user.role, isActive: user.isActive };
    } catch {
        // Public reads stay public when credentials are stale or unavailable.
    }

    return next();
};

exports.restrictTo = (...roles)=>{
    return (req,res,next)=>{
        if(!roles.includes(req.user.role)){
            return next(new AppError("You do not have permission to perform this action",403))
        }
        next()
    }
}
