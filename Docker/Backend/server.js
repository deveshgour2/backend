import express from "express";

const app = express()
const PORT = 7000

app.get("/", (req, res) => {
    res.status(200).send("Hello World")
})

app.get("/data", (req, res) => {
    res.status(200).json({
        data: "This is a data endpoint"
    })
})

app.get("/api/health", (req, res) => {
    res.status(200).json({
        status:"ok",
        timestamp: new Date()
    })
})

app.listen(PORT || 3000, () => {
    console.log(`Server is running on port ${PORT || 3000}`)
})