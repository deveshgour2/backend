import express from "express"
import cookieParser from "cookie-parser"
import authRouter from "./routes/auth.routes.js"
import morgan from "morgan"
import cors from "cors"
import chatRouter from "./routes/chat.routes.js"

const app = express()

app.use(cookieParser())
app.use(express.json())
app.use(morgan("dev"))
app.use(cors({
    origin:["https://prompto-5775.onrender.com", "http://localhost:5173"],
    credentials:true,
    methods:["get", "post", "put", "DELETE"],
}))
app.use(express.static("./public"))

app.use('/api/auth', authRouter)
app.use('/api/chats', chatRouter)


app.use('*', (req, res) => {
    res.sendFile( __dirname , '..','/public/index.html')
})

export default app