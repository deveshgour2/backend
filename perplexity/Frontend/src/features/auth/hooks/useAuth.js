import { useDispatch } from "react-redux";
import { register, login, getMe, logout } from "../services/auth.api";
import { setUser, setLoading, setError } from "../auth.slice";
import { extractApiErrorMessage, toast } from "../../../shared/utils/toast";

export function useAuth() {
    const dispatch = useDispatch()

    async function handleRegister({ email, username, password }) {
        try {
            dispatch(setLoading(true))
            dispatch(setError(null))
            await register({ email, username, password })
            toast.info(
                `Verification email sent to ${email}. Please check your inbox and verify your account before signing in.`,
                { title: "Verification Email Sent", code: 201, duration: 6000 }
            )
            return true
        } catch (error) {
            const message = extractApiErrorMessage(error, "Registration failed")
            dispatch(setError(message))
            toast.fromApiError(error, "Registration failed")
            return false
        } finally {
            dispatch(setLoading(false))
        }
    }

    async function handleLogin({ email, password }) {
        try {
            dispatch(setLoading(true))
            dispatch(setError(null))
            const data = await login({ email, password })
            dispatch(setUser(data.user))
            toast.fromStatus(200, data?.message || "Signed in successfully", {
                title: "Welcome back",
            })
            return true
        } catch (error) {
            const message = extractApiErrorMessage(error, "Login failed")
            dispatch(setError(message))
            const errorCode = error?.response?.data?.err
            if (errorCode === "email not verified" || message.toLowerCase().includes("verify your email")) {
                toast.warning(
                    "Please verify your email from the verification link sent to your inbox before signing in.",
                    {
                        title: "Email Verification Required",
                        code: error?.response?.status || 400,
                        duration: 5500,
                    }
                )
            } else {
                toast.fromApiError(error, "Login failed")
            }
            return false
        } finally {
            dispatch(setLoading(false))
        }
    }

    async function handleGetMe() {
        try {
            dispatch(setLoading(true))
            const data = await getMe()
            dispatch(setUser(data.user))
        } catch (error) {
            const status = error?.response?.status
            const message = extractApiErrorMessage(error, "Failed to fetch user data")
            dispatch(setError(message))
            if (status && status !== 401 && status !== 400) {
                toast.fromApiError(error, "Failed to restore session")
            }
        } finally {
            dispatch(setLoading(false))
        }
    }

    async function handleLogout() {
        try {
            const data = await logout()
            dispatch(setUser(null))
            toast.fromStatus(200, data?.message || "Logout successful", {
                title: "Signed Out",
            })
        } catch (error) {
            const message = extractApiErrorMessage(error, "Logout failed")
            dispatch(setError(message))
            toast.fromApiError(error, "Logout failed")
            throw error
        }
    }

    return {
        handleRegister,
        handleLogin,
        handleGetMe,
        handleLogout
    }
}
