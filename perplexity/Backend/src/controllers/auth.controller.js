import userModel from "../models/user.model.js"
import { sendEmail } from "../services/mail.service.js"
import jwt from "jsonwebtoken"

export async function register(req, res) {
    try {
        const { username, password } = req.body
        const email = req.body.email?.trim().toLowerCase()
        const trimmedUsername = username?.trim()

        const isUserExists = await userModel.findOne({
            $or: [{ email }, { username: trimmedUsername }]
        })

        if (isUserExists) {
            return res.status(400).json({
                message: "User with this email or username already exists",
                success: false,
                err: "user already exists"
            })
        }

        const user = await userModel.create({
            username: trimmedUsername,
            email,
            password
        })

        const emailVerificationToken = jwt.sign(
            {
                userId: user._id,
                email: user.email
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )

        const backendUrl = process.env.BACKEND_URL || "https://prompto-5775.onrender.com"

        try {
            await sendEmail({
                to: email,
                subject: "Welcome to Prompto - Verify your email",
                html: `<p>Hi ${trimmedUsername},</p>
                       <p>Welcome to Prompto! Please click the link below to verify your email address.</p>
                       <p><a href="${backendUrl}/api/auth/verify-email?token=${emailVerificationToken}">Verify Email</a></p>
                       <p>If you did not register with us, please ignore this email.</p>
                       <p>Best regards,<br/>The Prompto Team</p>`,
            })
        } catch (mailError) {
            await userModel.findByIdAndDelete(user._id)
            console.error("Failed to send verification email:", mailError)
            return res.status(500).json({
                message: "Account could not be created because the verification email failed to send. Please try again.",
                success: false,
                err: "email send failed"
            })
        }

        return res.status(201).json({
            message: "User registered successfully. Verification email sent.",
            success: true,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
    } catch (err) {
        if (err?.code === 11000) {
            return res.status(409).json({
                message: "User with this email or username already exists",
                success: false,
                err: "duplicate user"
            })
        }
        console.error("Register error:", err)
        return res.status(500).json({
            message: "Failed to create account. Please try again.",
            success: false,
            err: err.message
        })
    }
}

export async function verifyEmail(req, res) {
    try {
        const { token } = req.query

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await userModel.findOne({
            email: decoded.email?.toLowerCase()
        })

        if (!user) {
            return res.status(400).json({
                message: "Invalid token",
                success: false,
                err: "user not found"
            })
        }

        user.verified = true
        await user.save()

        const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173"
        const html = `
        <h1>Email Verified Successfully</h1>
        <p>Your email has been verified successfully. You can now log in to your account.</p>
        <a href="${frontendUrl}/login?verified=true">Login to Prompto</a>`

        return res.send(html)
    } catch (err) {
        return res.status(400).json({
            message: "Invalid or expired token",
            success: false,
            err: err.message
        })
    }
}

export async function login(req, res) {
    try {
        const email = req.body.email?.trim().toLowerCase()
        const { password } = req.body

        const user = await userModel.findOne({ email })

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password",
                success: false,
                err: "user not found"
            })
        }

        const isPasswordMatch = await user.comparePassword(password)

        if (!isPasswordMatch) {
            return res.status(400).json({
                message: "Invalid email or password",
                success: false,
                err: "incorrect password"
            })
        }

        if (!user.verified) {
            return res.status(400).json({
                message: "Please verify your email before Login",
                success: false,
                err: "email not verified"
            })
        }

        const token = jwt.sign(
            {
                id: user._id,
                username: user.username,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        )

        res.cookie("token", token)

        return res.status(200).json({
            message: "login successfully",
            success: true,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
    } catch (err) {
        console.error("Login error:", err)
        return res.status(500).json({
            message: "Login failed. Please try again.",
            success: false,
            err: err.message
        })
    }
}

export async function getMe(req, res) {
    const userId = req.user.id

    const user = await userModel.findById(userId).select("-password")

    if (!user) {
        return res.status(404).json({
            message: "user not found",
            success: false,
            err: "user not found"
        })
    }

    res.status(200).json({
        message: "user fetched successfully",
        success: true,
        user
    })
}

export function logout(req, res) {
    res.clearCookie("token")
    res.status(200).json({
        message: "Logout successful",
        success: true
    })
}
