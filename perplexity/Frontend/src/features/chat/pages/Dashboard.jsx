import { useEffect, useMemo, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useNavigate } from 'react-router'
import { useChat } from '../hooks/useChat'
import { useAuth } from '../../auth/hooks/useAuth'
import { toast } from '../../../shared/utils/toast'

const Icon = ({ children, className = 'h-5 w-5' }) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    {children}
  </svg>
)

const LOGO_PATH = 'M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4'

const DEFAULT_SUGGESTIONS = [
  'Explain this error message',
  'Give me MERN project ideas',
  'Write a LinkedIn post about my project',
  'Plan my study day'
]

const createSuggestions = (recentChats) => {
  const historySuggestions = recentChats
    .filter((chat) => chat.title)
    .flatMap((chat) => [
      `Continue exploring "${chat.title}"`,
      `Give me a new perspective on "${chat.title}"`,
      `Summarize my conversation about "${chat.title}"`
    ])

  const availableSuggestions = [...new Set([...historySuggestions, ...DEFAULT_SUGGESTIONS])]
  for (let index = availableSuggestions.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[availableSuggestions[index], availableSuggestions[randomIndex]] = [
      availableSuggestions[randomIndex],
      availableSuggestions[index]
    ]
  }

  return availableSuggestions.slice(0, 4)
}

const Dashboard = () => {
  const { initializeSocketConnection, handleSendMessage, handleGetChats, handleGetMessages, handleDeleteChat } = useChat()
  const { handleLogout } = useAuth()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)
  const { chats = {}, currentChatId, isLoading } = useSelector((state) => state.chat)
  const [prompt, setPrompt] = useState('')
  const [activeChatId, setActiveChatId] = useState(currentChatId || null)
  const [pendingMessage, setPendingMessage] = useState(null)
  const [isOptionsOpen, setIsOptionsOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => window.innerWidth >= 768)
  const [chatSearch, setChatSearch] = useState('')
  const [copiedMessageId, setCopiedMessageId] = useState(null)
  const bottomRef = useRef(null)
  const textareaRef = useRef(null)
  const optionsRef = useRef(null)

  useEffect(() => {
    const socket = initializeSocketConnection()
    handleGetChats().catch((error) => console.error(error))
    return () => {
      socket?.disconnect()
    }
  }, [])

  const activeChat = activeChatId ? chats[activeChatId] : null
  const activeChatTitle = activeChat?.title || 'Prompto'
  const messages = activeChat?.messages || []
  const displayedMessages = pendingMessage
    ? [...messages, { content: pendingMessage, role: 'user', pending: true }]
    : messages

  const recentChats = useMemo(
    () => [...Object.values(chats)].sort(
      (a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0)
    ),
    [chats]
  )

  const filteredChats = useMemo(() => {
    const query = chatSearch.trim().toLowerCase()
    if (!query) return recentChats
    return recentChats.filter((chat) => (chat.title || 'New conversation').toLowerCase().includes(query))
  }, [chatSearch, recentChats])

  const suggestions = useMemo(() => createSuggestions(recentChats), [recentChats])

  useEffect(() => {
    document.title = activeChatTitle
  }, [activeChatTitle])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [displayedMessages.length, isLoading])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`
  }, [prompt])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setIsOptionsOpen(false)
        if (window.innerWidth < 768) {
          setIsSidebarOpen(false)
        }
      }
    }
    const onClickOutside = (event) => {
      if (optionsRef.current && !optionsRef.current.contains(event.target)) {
        setIsOptionsOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onClickOutside)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onClickOutside)
    }
  }, [])

  const selectChat = async (chatId) => {
    setActiveChatId(chatId)
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false)
    }
    if (!chats[chatId]?.messages?.length) {
      await handleGetMessages(chatId).catch((error) => console.error(error))
    }
  }

  const sendMessage = async (event) => {
    event.preventDefault()

    const trimmedPrompt = prompt.trim()
    if (!trimmedPrompt || isLoading) return

    setPrompt('')
    setPendingMessage(trimmedPrompt)
    try {
      const { chat } = await handleSendMessage({
        message: trimmedPrompt,
        chatId: activeChatId
      })
      setActiveChatId(chat._id)
      setPendingMessage(null)
    } catch (error) {
      setPrompt(trimmedPrompt)
      setPendingMessage(null)
      console.error(error)
    }
  }

  const startNewChat = () => {
    setPrompt('')
    setActiveChatId(null)
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false)
    }
    textareaRef.current?.focus()
  }

  const deleteConversation = async (chatId = activeChatId) => {
    if (!chatId) return

    try {
      await handleDeleteChat(chatId)
      if (chatId === activeChatId) {
        setActiveChatId(null)
        setPrompt('')
      }
      setIsOptionsOpen(false)
    } catch (error) {
      console.error(error)
    }
  }

  const logout = async () => {
    try {
      await handleLogout()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error(error)
    }
  }

  const copyMessage = async (content, messageId) => {
    try {
      await navigator.clipboard.writeText(content)
      setCopiedMessageId(messageId)
      toast.info('Message copied to clipboard.', {
        title: 'Copied',
        duration: 2000,
      })
      setTimeout(() => setCopiedMessageId(null), 2000)
    } catch (error) {
      toast.error('Could not access clipboard.', {
        title: 'Copy Failed',
      })
      console.error(error)
    }
  }

  const editMessage = (content) => {
    setPrompt(content)
    textareaRef.current?.focus()
  }

  const applySuggestion = (text) => {
    setPrompt(text)
    textareaRef.current?.focus()
  }

  const displayName = user?.username || user?.name || 'there'

  return (
    <main className="flex h-dvh w-full overflow-hidden bg-[#101314] text-[#d3d5da]">
      {isSidebarOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex max-w-[85vw] shrink-0 flex-col border-r border-white/[0.07] bg-[#171a1b] text-[#d3d5da] transition-all duration-200 md:static md:z-auto md:max-w-none ${
          isSidebarOpen
            ? 'w-72 translate-x-0'
            : '-translate-x-full md:w-18 md:translate-x-0'
        }`}
      >
        <div className={`flex items-center gap-3 ${isSidebarOpen ? 'h-16 px-4' : 'flex-col justify-center gap-2 px-2 py-3'}`}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1d7f86] shadow-lg shadow-[#1d7f86]/25">
            <Icon className="h-5 w-5 text-white">
              <path d={LOGO_PATH} />
            </Icon>
          </div>
          {isSidebarOpen && <span className="text-xl font-bold tracking-tight text-white">Prompto</span>}
          <button
            aria-expanded={isSidebarOpen}
            aria-label={isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            className={`${isSidebarOpen ? 'ml-auto' : ''} rounded-lg p-1.5 text-[#8b9296] transition hover:bg-white/10 hover:text-white`}
            onClick={() => setIsSidebarOpen((open) => !open)}
            type="button"
          >
            <Icon className="h-5 w-5">
              {isSidebarOpen ? <path d="M15 6 9 12l6 6" /> : <path d="m9 6 6 6-6 6" />}
            </Icon>
          </button>
        </div>

        <div className={isSidebarOpen ? 'px-3' : 'px-2'}>
          <button
            aria-label="New conversation"
            className={`flex rounded-xl border border-white/10 bg-white/[0.05] py-2.5 text-sm font-medium text-[#d3d5da] transition hover:border-[#1d7f86]/60 hover:bg-[#1d7f86]/15 hover:text-white ${
              isSidebarOpen ? 'w-full items-center gap-3 px-3.5' : 'w-full items-center justify-center px-2'
            }`}
            onClick={startNewChat}
            title="New conversation"
            type="button"
          >
            <Icon className="h-4.5 w-4.5">
              <path d="M12 5v14M5 12h14" />
            </Icon>
            {isSidebarOpen && 'New conversation'}
          </button>
        </div>

        {isSidebarOpen && (
          <label className="mx-3 mt-3.5 flex items-center gap-2 rounded-xl border border-white/10 bg-[#101314]/70 px-3 py-2 text-sm text-[#8b9296] transition focus-within:border-[#1d7f86]/50">
            <Icon className="h-4 w-4 shrink-0">
              <circle cx="11" cy="11" r="6" />
              <path d="m16 16 4 4" />
            </Icon>
            <input
              aria-label="Search conversations"
              className="min-w-0 flex-1 bg-transparent text-sm text-[#d3d5da] outline-none placeholder:text-[#6d7478]"
              onChange={(event) => setChatSearch(event.target.value)}
              placeholder="Search chats..."
              value={chatSearch}
            />
            {chatSearch && (
              <button
                aria-label="Clear search"
                className="rounded p-0.5 text-[#8b9296] transition hover:bg-white/10 hover:text-white"
                onClick={() => setChatSearch('')}
                type="button"
              >
                <Icon className="h-3.5 w-3.5">
                  <path d="M18 6 6 18M6 6l12 12" />
                </Icon>
              </button>
            )}
          </label>
        )}

        <div className={`scrollbar-none mt-5 flex-1 overflow-y-auto ${isSidebarOpen ? 'px-3' : 'px-2'}`}>
          {isSidebarOpen && (
            <p className="px-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6d7478]">
              Recent conversations
            </p>
          )}
          <div className="mt-2 space-y-1">
            {filteredChats.length === 0 && isSidebarOpen ? (
              <p className="px-2.5 py-3 text-xs leading-5 text-[#8b9296]">
                {chatSearch ? 'No conversations match your search.' : 'Your conversations will appear here after you send a message.'}
              </p>
            ) : filteredChats.map((chat) => (
              <div
                className={`group flex w-full items-center gap-1.5 rounded-xl py-1.5 text-left text-sm transition ${
                  isSidebarOpen ? 'px-2.5' : 'justify-center px-2'
                } ${
                  activeChatId === chat._id
                    ? 'bg-[#1d7f86]/20 text-white ring-1 ring-[#1d7f86]/35'
                    : 'text-[#b8bec4] hover:bg-white/[0.06] hover:text-white'
                }`}
                key={chat._id}
              >
                <button
                  aria-label={chat.title || 'Open conversation'}
                  className={`flex min-w-0 items-center gap-2.5 py-1 text-left ${isSidebarOpen ? 'flex-1' : 'justify-center'}`}
                  onClick={() => selectChat(chat._id)}
                  title={chat.title || 'New conversation'}
                  type="button"
                >
                  <Icon className="h-4 w-4 shrink-0 opacity-75">
                    <path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.5 8.5 0 0 1-4-.9L4 19l1-3.5a7.2 7.2 0 0 1-1-4A7.5 7.5 0 0 1 12 4a7.5 7.5 0 0 1 8 7.5Z" />
                  </Icon>
                  {isSidebarOpen && <span className="truncate">{chat.title || 'New conversation'}</span>}
                </button>
                <button
                  aria-label={`Delete ${chat.title || 'conversation'}`}
                  className={`shrink-0 rounded-lg p-1.5 text-[#8b9296] opacity-0 transition hover:bg-rose-500/15 hover:text-rose-300 group-hover:opacity-100 focus-visible:opacity-100 max-md:opacity-100 ${isSidebarOpen ? '' : 'hidden'}`}
                  onClick={(event) => {
                    event.stopPropagation()
                    deleteConversation(chat._id)
                  }}
                  type="button"
                >
                  <Icon className="h-3.5 w-3.5">
                    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                  </Icon>
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className={`border-t border-white/[0.07] p-3 ${isSidebarOpen ? '' : 'px-2'}`}>
          <div className={`flex items-center gap-3 rounded-xl py-1.5 ${isSidebarOpen ? 'px-2' : 'justify-center px-0'}`}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1d7f86] text-xs font-bold uppercase text-white shadow-sm shadow-[#1d7f86]/30">
              {displayName.charAt(0)}
            </div>
            {isSidebarOpen && (
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">{displayName}</p>
                <p className="text-xs text-[#8b9296]">Personal workspace</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-white/[0.07] bg-[#101314]/80 px-4 backdrop-blur-md sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              aria-label="Open sidebar"
              className="rounded-lg p-2 text-[#d3d5da] transition hover:bg-white/10 md:hidden"
              onClick={() => setIsSidebarOpen(true)}
              type="button"
            >
              <Icon className="h-5 w-5">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </Icon>
            </button>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1d7f86] md:hidden">
              <Icon className="h-4 w-4 text-white">
                <path d={LOGO_PATH} />
              </Icon>
            </div>
            <span className="max-w-[min(55vw,28rem)] truncate text-base font-semibold text-white sm:text-lg">
              {activeChatTitle}
            </span>
          </div>

          <div className="relative" ref={optionsRef}>
            <button
              aria-expanded={isOptionsOpen}
              aria-label="More options"
              className="rounded-lg p-2 text-[#b8bec4] transition hover:bg-white/10 hover:text-white"
              onClick={() => setIsOptionsOpen((open) => !open)}
              type="button"
            >
              <Icon>
                <circle cx="5" cy="12" r="1.2" />
                <circle cx="12" cy="12" r="1.2" />
                <circle cx="19" cy="12" r="1.2" />
              </Icon>
            </button>
            {isOptionsOpen && (
              <div className="absolute right-0 top-11 z-20 min-w-48 rounded-xl border border-white/10 bg-[#1c2122] p-1.5 shadow-2xl shadow-black/50">
                <button
                  className="flex w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm text-rose-300 transition hover:bg-rose-500/15 disabled:cursor-not-allowed disabled:opacity-40"
                  disabled={!activeChatId}
                  onClick={() => deleteConversation()}
                  type="button"
                >
                  <Icon className="h-4 w-4">
                    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                  </Icon>
                  Delete conversation
                </button>
                <button
                  className="flex w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm text-[#d3d5da] transition hover:bg-white/10 hover:text-white"
                  onClick={logout}
                  type="button"
                >
                  <Icon className="h-4 w-4">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                  </Icon>
                  Log out
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="scrollbar-none min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 pb-8 pt-8 sm:px-8 sm:pt-12">
              {displayedMessages.length === 0 ? (
                <div className="my-auto">
                  <div className="mb-8 text-center">
                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1d7f86]/15 text-[#4dc4ca] ring-1 ring-[#1d7f86]/30 shadow-lg shadow-[#1d7f86]/10">
                      <Icon className="h-7 w-7">
                        <path d={LOGO_PATH} />
                      </Icon>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                      How can I help you today?
                    </h1>
                    <p className="mx-auto mt-3 max-w-lg text-base leading-6 text-[#8b9296]">
                      Ask anything, explore new ideas, or get help turning your thoughts into action.
                    </p>
                  </div>

                  <div className="mx-auto grid max-w-xl gap-2.5 sm:grid-cols-2">
                    {suggestions.map((text) => (
                      <button
                        className="rounded-xl border border-white/10 bg-[#171a1b]/70 px-4 py-3 text-left text-sm text-[#d3d5da] transition hover:border-[#1d7f86]/60 hover:bg-[#1d7f86]/10 hover:text-white"
                        key={text}
                        onClick={() => applySuggestion(text)}
                        type="button"
                      >
                        {text}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {displayedMessages.map((message, index) => (
                    <div
                      className={`group flex gap-3.5 ${message.role === 'user' ? 'justify-end' : ''}`}
                      key={`${message.role}-${message._id || index}`}
                    >
                      {message.role !== 'user' && (
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#1d7f86]/20 text-[#4dc4ca] ring-1 ring-[#1d7f86]/30">
                          <Icon className="h-4 w-4">
                            <path d={LOGO_PATH} />
                          </Icon>
                        </div>
                      )}
                      <div className={`max-w-[85%] text-[15.5px] leading-7 sm:max-w-[80%] ${message.role === 'user' ? 'flex flex-col items-end' : 'text-[#d3d5da]'}`}>
                        {message.role === 'user' ? (
                          <>
                            <div className="whitespace-pre-wrap rounded-2xl bg-[#1d7f86] px-4 py-2.5 text-white shadow-md shadow-[#1d7f86]/15">
                              {message.content}
                            </div>
                            <div className="mt-1 flex justify-end gap-1">
                              <button
                                aria-label={copiedMessageId === `user-${message._id || index}` ? 'Copied user message' : 'Copy user message'}
                                className="rounded-md p-1.5 text-xs text-[#8b9296] opacity-0 transition hover:bg-white/10 hover:text-white group-hover:opacity-100 focus-visible:opacity-100 max-md:opacity-100"
                                onClick={() => copyMessage(message.content, `user-${message._id || index}`)}
                                type="button"
                              >
                                <Icon className="h-3.5 w-3.5">
                                  {copiedMessageId === `user-${message._id || index}` ? (
                                    <path d="m5 12 4 4L19 6" />
                                  ) : (
                                    <>
                                      <path d="M9 9h10v10H9z" />
                                      <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
                                    </>
                                  )}
                                </Icon>
                              </button>
                              <button
                                aria-label="Edit user message"
                                className="rounded-md p-1.5 text-xs text-[#8b9296] opacity-0 transition hover:bg-white/10 hover:text-white group-hover:opacity-100 focus-visible:opacity-100 max-md:opacity-100"
                                onClick={() => editMessage(message.content)}
                                type="button"
                              >
                                <Icon className="h-3.5 w-3.5">
                                  <path d="m4 16-.8 4.8L8 20l11.5-11.5a2.1 2.1 0 0 0-3-3L5 17Z" />
                                  <path d="m14.5 7.5 3 3" />
                                </Icon>
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="min-w-0">
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm]}
                              components={{
                                h1: ({ children }) => <h1 className="mb-3 text-xl font-semibold text-white">{children}</h1>,
                                h2: ({ children }) => <h2 className="mb-2.5 text-lg font-semibold text-white">{children}</h2>,
                                h3: ({ children }) => <h3 className="mb-2 text-base font-semibold text-white">{children}</h3>,
                                p: ({ children }) => <p className="mb-3 text-[15.5px] leading-7 last:mb-0">{children}</p>,
                                ul: ({ children }) => <ul className="mb-3 list-disc space-y-1 pl-5 last:mb-0">{children}</ul>,
                                ol: ({ children }) => <ol className="mb-3 list-decimal space-y-1 pl-5 last:mb-0">{children}</ol>,
                                a: ({ children, href }) => <a className="text-[#4dc4ca] underline decoration-[#4dc4ca]/40 underline-offset-2 hover:text-[#7fdde1]" href={href} rel="noreferrer" target="_blank">{children}</a>,
                                table: ({ children }) => <div className="mb-3 overflow-x-auto rounded-lg border border-white/10"><table className="w-full border-collapse text-sm">{children}</table></div>,
                                th: ({ children }) => <th className="border-b border-white/10 bg-white/5 px-3 py-2 text-left font-semibold text-white">{children}</th>,
                                td: ({ children }) => <td className="border-t border-white/10 px-3 py-2">{children}</td>,
                                code: ({ children, className }) => (
                                  <code className={className ? 'block overflow-x-auto rounded-xl border border-white/10 bg-[#0b0d0e] p-3.5 text-sm leading-6 text-[#e2e8f0]' : 'rounded-md bg-white/10 px-1.5 py-0.5 text-sm text-[#e2e8f0]'}>
                                    {children}
                                  </code>
                                ),
                                pre: ({ children }) => <pre className="mb-3 overflow-x-auto last:mb-0">{children}</pre>
                              }}
                            >
                              {message.content}
                            </ReactMarkdown>
                            <button
                              aria-label={copiedMessageId === `${message.role}-${message._id || index}` ? 'Copied AI reply' : 'Copy AI reply'}
                              className="mt-2 flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-[#8b9296] opacity-0 transition hover:bg-white/10 hover:text-white group-hover:opacity-100 focus-visible:opacity-100 max-md:opacity-100"
                              onClick={() => copyMessage(message.content, `${message.role}-${message._id || index}`)}
                              type="button"
                            >
                              <Icon className="h-3.5 w-3.5">
                                {copiedMessageId === `${message.role}-${message._id || index}` ? (
                                  <path d="m5 12 4 4L19 6" />
                                ) : (
                                  <>
                                    <path d="M9 9h10v10H9z" />
                                    <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
                                  </>
                                )}
                              </Icon>
                              {copiedMessageId === `${message.role}-${message._id || index}` ? 'Copied' : 'Copy'}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div aria-label="Prompto is thinking" className="flex items-center gap-3.5" role="status">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#1d7f86]/20 text-[#4dc4ca] ring-1 ring-[#1d7f86]/30">
                        <Icon className="h-4 w-4 animate-pulse">
                          <path d={LOGO_PATH} />
                        </Icon>
                      </div>
                      <div className="flex items-center gap-1.5 rounded-2xl border border-white/10 bg-[#171a1b] px-4 py-3">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-[#4dc4ca] [animation-delay:-0.3s]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-[#4dc4ca] [animation-delay:-0.15s]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-[#4dc4ca]" />
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>
              )}
            </div>
          </div>

          <div className="mx-auto w-full max-w-3xl shrink-0 px-4 pb-4 sm:px-8">
            <form
              className="rounded-2xl border border-white/10 bg-[#171a1b] p-2 shadow-2xl shadow-black/30 transition focus-within:border-[#1d7f86]/60 focus-within:ring-1 focus-within:ring-[#1d7f86]/30"
              onSubmit={sendMessage}
            >
              <textarea
                aria-label="Message Prompto"
                className="scrollbar-none block min-h-11 w-full resize-none overflow-y-auto bg-transparent px-3 py-2 text-[15.5px] leading-6 text-white outline-none placeholder:text-[#6d7478]"
                onChange={(event) => setPrompt(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    sendMessage(event)
                  }
                }}
                placeholder="Message Prompto..."
                ref={textareaRef}
                rows="1"
                value={prompt}
              />
              <div className="flex items-center justify-between px-2 pb-0.5 pt-1">
                <span className="hidden text-[11px] text-[#6d7478] sm:inline">
                  Enter to send · Shift + Enter for new line
                </span>
                <button
                  aria-label="Send message"
                  className="ml-auto flex h-9 w-9 items-center justify-center rounded-xl bg-[#1d7f86] text-white shadow-md shadow-[#1d7f86]/20 transition hover:bg-[#2499a1] disabled:cursor-not-allowed disabled:opacity-40"
                  disabled={!prompt.trim() || isLoading}
                  type="submit"
                >
                  {isLoading ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <Icon className="h-4.5 w-4.5">
                      <path d="M5 12h13M13 6l6 6-6 6" />
                    </Icon>
                  )}
                </button>
              </div>
            </form>
            <p className="mt-2 text-center text-xs text-[#6d7478]">
              Prompto can make mistakes. Check important info.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Dashboard
