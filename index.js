import express from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { user as User } from './model/user.js';
import { Book } from './model/book.js';

const app = express();

mongoose.connect('mongodb+srv://peter:QnrYHVaer5BvFvnQ@cluster0.gqtnlmv.mongodb.net/auth?appName=Cluster0')
.then(()=>console.log("mongodb connected"))
.catch((err)=>console.log(err))

app.use(express.json())

app.post('/signup', async (req, res)=>{
    try{
        const { fullName, userName, password } = req.body
        const existingUser = await User.find({userName})
        if(existingUser.length != 0){
            return res.status(400).json({message: "userName already taken"})
        }
        const hashedPassword = await bcrypt.hash(password, 10)
        const newUser = new User({ fullName, userName, password: hashedPassword, role: "user" })
        await newUser.save()
        return res.status(200).json({message: "Account created successfully!"})
    }catch (err){
        console.log(err)
        return res.status(500).json({message: "Internal server error!"})
    }
})


app.post('/login', async (req, res)=>{
    try{
        const { userName, password } = req.body
        const user = await User.findOne({userName: userName})
        if(!user){
            return res.status(400).json({message: "Incorrect user or password"})
        }
        const isMatch = await bcrypt.compare(password, user.password)
        if(!isMatch){
            return res.status(400).json({message: "Incorrect user or password!"})
        }

        const token = jwt.sign({id:user.id, fullName:user.fullName, role: user.role}, "123")
        return res.status(200).json({
            message: "Login completed!",
            token : token
        })
    }catch(err){
        console.log(err)
        return res.status(500).json({message: "Internal server error!"})
    }
})


app.get('/books', auth, async (req, res)=>{
    try{
        const book = await Book.find()
        return res.status(200).json(book)
    }catch(err){
        console.log(err)
        return res.status(500).json({massage:"Internal server error"})
    }
})

app.post('/books', auth, async (req,res)=>{
    try{
        if(req.user.role !== "admin") {
            return res.status(401).json({message: "Not authorized!"})
        }
        const book = new Book({
            title: req.body.title,
            author: req.body.author,
            price: req.body.price
        })
        await book.save()
        return res.status(201).json({massage: "Book added successfully!"})
    }catch(err){
        console.log(err)
        return res.status(500).json({massage:"Internal server error"})
    }
})

app.put('/books/:id', auth, async (req, res)=>{
    try{
        const book = await Book.findByIdAndUpdate(req.params.id, {
            title: req.body.title,
            author: req.body.author,
            price: req.body.price
        }, { new:true })
        return res.status(200).json({massge: "updeted succesfully!"})
    }catch(err){
        console.log(err)
        return res.status(500).json({massage:"Internal server error"})
    }
})

function auth(req, res, next){
    const token = req.headers['authorization']?.split(" ")[1]
    if(!token) return res.status(401).json({message: "Not authorized!"})
    jwt.verify(token, "123", (err, decoded)=>{
        if(err) return res.status(401).json({message: "Invalid token!"})
        req.user = decoded
        next()
    })
}

app.listen(3000),()=>{
    console.log("server runnig on port 3000!")
}