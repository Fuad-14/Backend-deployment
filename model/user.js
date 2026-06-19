import mongoose from "mongoose";


const userSchema = new mongoose.Schema({
    fullName : {type:String, required:true},
    userName : {type:String, required:true, unique:true},
    password : {type:String, required:true},
    role: {type:String}
})

export const user = mongoose.model('user', userSchema)