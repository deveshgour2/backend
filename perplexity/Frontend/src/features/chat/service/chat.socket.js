import { io } from "socket.io-client"
import { toast } from "../../../shared/utils/toast"

export const initializeSocketConnection = () => {
    const socket = io("https://prompto-5775.onrender.com", {
        withCredentials: true
    })

    socket.on("connect", () => {
        console.log("connected to socket.io server")
    })

    socket.on("connect_error", () => {
        toast.warning("Real-time connection could not be established.", {
            title: "Socket Connection",
            code: "SOCKET_ERR",
        })
    })

    return socket
}
