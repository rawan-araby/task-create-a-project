const mongoose = require("mongoose")
const validator = require('validator')
const bcryptjs = require('bcryptjs')
const jwt = require('jsonwebtoken')
const userSchema = new mongoose.Schema ({
     username : {
        type : String,
        require : true,
        trim : true
    },
    password :{
        type : String ,
        required : true ,
        trim : true ,
        minLength : 8 ,
        validate(value){
            let password = new RegExp("^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])");
            if(!password.test(value)){
                throw new Error("Password must include.......")

            }
        }


    },
    email : {
        type : String ,
        required : true ,
        trim : true ,
        Lowercase : true ,
        unique : true ,
        validate(val){
            if(!validator.isEmail(val)){
                throw new Error("Email is INVALID")
            }
        }

    },
    age : {
        type : Number,
        default : 18 ,
        validate(val){
            if(val <= 0){
                throw new Error("age must be positive number")
            }
        }
    },
    city :{
        type : String ,
        require : true,
        trim : true ,
    },
    tokens :[
        {
             type : String ,
        required : true
        }
        
    ]

})

userSchema.virtual('tasks' , 
    {
        ref: 'Task',
        localField: "_id",
        foreignField: "onwer"
    }
)
userSchema.pre("save" , async function () {
    const user = this 
    console.log(user)
    if(user.isModified('password'))
    user.password = await bcryptjs.hash (user.password ,8)
})

userSchema.statics.findByCredentials = async(email , password)=>{
     
    const user = await User.findOne({ email : email})
   
    if(!user){
        throw new Error("unable to login")
    }
    const isMatch = await bcryptjs.compare(password , user.password)
    
     
    if(!isMatch){
        throw new Error("unable to login")
    }
    
    return user
}

userSchema.methods.generateToken = async function () {
    const user = this 
    const token = jwt.sign({_id : user._id.toString() }, "rawan200")
    user.tokens = user.tokens.concat(token)
    await user.save()

    return token
}

userSchema.methods.toJSON = function (){
    const user = this
    const userObject = user.toObject()
    delete userObject.password
    delete userObject.tokens
    return userObject
}

const  User = mongoose.model('user' , userSchema)

module.exports = User