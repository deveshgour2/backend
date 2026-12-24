import { initializeSocketConnection } from "../service/chat.socket";
import { sendMessage, getChats, getMessages, deleteChat } from "../service/chat.api";
import { useDispatch, useSelector } from "react-redux";
import { setChats, setCurrentChatId, setError, setLoading } from "../chat.slice";
import { extractApiErrorMessage, toast } from "../../../shared/utils/toast";

export const useChat = () => {

    const dispatch = useDispatch()
    const chats = useSelector((state) => state.chat.chats)

    async function handleSendMessage({ message, chatId }) {
        const trimmedMessage = message.trim()
        if (!trimmedMessage) {
            toast.warning("Please enter a message before sending.", {
                title: "Empty Message",
                code: "400",
            })
            return
        }

        try {
            dispatch(setLoading(true))
            dispatch(setError(null))
            const data = await sendMessage({ message: trimmedMessage, chatId })
            const { chat, aiMessage } = data
            dispatch(setChats({
                ...chats,
                [chat._id]: {
                    ...chat,
                    messages: [
                        ...(chats[chat._id]?.messages || []),
                        { content: trimmedMessage, role: "user" },
                        aiMessage
                    ]
                }
            }))
            dispatch(setCurrentChatId(chat._id))
            return data
        } catch (error) {
            const messageText = extractApiErrorMessage(error, "Unable to send message")
            dispatch(setError(messageText))
            toast.fromApiError(error, "Unable to send message")
            throw error
        } finally {
            dispatch(setLoading(false))
        }
    }

    async function handleGetChats() {
        try {
            const data = await getChats()
            const nextChats = data.chats.reduce((result, chat) => ({
                ...result,
                [chat._id]: { ...chat, messages: [] }
            }), {})
            dispatch(setChats(nextChats))
            return nextChats
        } catch (error) {
            const messageText = extractApiErrorMessage(error, "Unable to load conversations")
            dispatch(setError(messageText))
            toast.fromApiError(error, "Unable to load conversations")
            throw error
        }
    }

    async function handleGetMessages(chatId) {
        try {
            const data = await getMessages(chatId)
            dispatch(setChats({
                ...chats,
                [chatId]: { ...chats[chatId], messages: data.messages }
            }))
            return data.messages
        } catch (error) {
            const messageText = extractApiErrorMessage(error, "Unable to load messages")
            dispatch(setError(messageText))
            toast.fromApiError(error, "Unable to load messages")
            throw error
        }
    }

    async function handleDeleteChat(chatId) {
        try {
            const data = await deleteChat(chatId)
            const nextChats = { ...chats }
            delete nextChats[chatId]
            dispatch(setChats(nextChats))
            toast.fromStatus(200, data?.message || "Chat deleted successfully", {
                title: "Deleted",
            })
        } catch (error) {
            const messageText = extractApiErrorMessage(error, "Unable to delete conversation")
            dispatch(setError(messageText))
            toast.fromApiError(error, "Unable to delete conversation")
            throw error
        }
    }

    return {
        initializeSocketConnection,
        handleSendMessage,
        handleGetChats,
        handleGetMessages,
        handleDeleteChat
    }
}
