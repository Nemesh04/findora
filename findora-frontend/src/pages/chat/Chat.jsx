
import React, {
    useState,
    useEffect,
    useMemo
} from "react";

import { useLocation } from "react-router-dom";

import {
    Search,
    MessageCircle,
    MoreVertical,
    Phone,
    Video,
    Info,
    Paperclip,
    Smile,
    Send,
    CheckCheck,
    ArrowLeft,
    Image,
    FileText,
    Bell,
    Pin,
    ShieldCheck,
    LoaderCircle,
    Handshake,
    X,
} from "lucide-react";

import useChat from "./hooks/useChat";

import HandoverConfirmation from "../../components/handover/HandoverConfirmation";

import "./Chat.css";

// ========================================
// HELPER FUNCTIONS
// ========================================

const getParticipant = (conversation) => {

    if (!conversation) return {};

    if (
        conversation.other_participant &&
        typeof conversation.other_participant === "object"
    ) {
        return conversation.other_participant;
    }

    if (
        conversation.other_user &&
        typeof conversation.other_user === "object"
    ) {
        return conversation.other_user;
    }

    if (conversation.other_participant_details) {
        return conversation.other_participant_details;
    }

    if (
        conversation.participant &&
        typeof conversation.participant === "object"
    ) {
        return conversation.participant;
    }

    return {};
};

// ========================================
// PARTICIPANT NAME
// ========================================

const getParticipantName = (participant) => {

    if (typeof participant === "string") {
        return participant;
    }

    return (
        participant?.full_name?.trim() ||
        participant?.name?.trim() ||
        participant?.username?.trim() ||
        participant?.email?.trim() ||
        "Findora Member"
    );
};

// ========================================
// INITIALS
// ========================================

const getInitials = (name) => {

    return (
        String(name || "FM")
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase() || "FM"
    );
};

// ========================================
// MESSAGE TEXT
// ========================================

const getMessageText = (msg) => {

    if (!msg) return "";

    const content = msg.content ?? msg.text ?? "";

    return typeof content === "string" ? content : "";
};

// ========================================
// MESSAGE TIME
// ========================================

const getMessageTime = (msg) => {

    const value =
        msg?.created_at ||
        msg?.timestamp ||
        msg?.sent_at;

    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });
};

// ========================================
// MATCHED ITEM
// ========================================

const getMatchItem = (conversation) => {

    const match = conversation?.match || {};

    return (
        match?.lost_report?.title ||
        match?.found_report?.title ||
        conversation?.item_title ||
        "Lost & Found Item"
    );
};

// ========================================
// GET ID
// ========================================

const getId = (value) => {

    if (value && typeof value === "object") {
        return value.id ?? null;
    }

    return value ?? null;
};

// ========================================
// CURRENT LOGGED-IN USER ID
// ========================================

const getCurrentUserId = (conversation) => {

    if (!conversation) return null;

    const otherId = getId(
        getParticipant(conversation)
    );

    const oneId = getId(conversation.participant_one);
    const twoId = getId(conversation.participant_two);

    if (otherId != null) {

        if (String(oneId) === String(otherId)) {
            return twoId;
        }

        if (String(twoId) === String(otherId)) {
            return oneId;
        }

    }

    try {

        const user = JSON.parse(
            localStorage.getItem("user") || "{}"
        );

        return (
            user.id ??
            user.user?.id ??
            user.user_id ??
            null
        );

    } catch {

        return null;

    }
};

// ========================================
// CHECK MESSAGE SENDER
// ========================================

const getSenderIsMe = (msg, currentUserId) => {

    const senderId = getId(msg?.sender);

    if (
        senderId == null ||
        currentUserId == null
    ) {
        return false;
    }

    return String(senderId) === String(currentUserId);
};

// ========================================
// GET MATCH ID
// ========================================

const getConversationMatchId = (conversation) => {

    const match = conversation?.match;

    if (match && typeof match === "object") {
        return match.id ?? null;
    }

    return match ?? null;
};

// ========================================
// MAIN CHAT COMPONENT
// ========================================

function Chat() {

    const location = useLocation();

    const requestedConversationId =
        location.state?.conversationId;

    const {
        conversations,
        activeChat,
        messages,
        loading,
        sending,
        error,
        loadConversations,
        selectChat,
        sendMessage,
    } = useChat();

    const [message, setMessage] = useState("");
    const [search, setSearch] = useState("");
    const [showDetails, setShowDetails] = useState(true);
    const [showMobileChat, setShowMobileChat] = useState(false);

    // HANDOVER MODAL STATE
    const [showHandover, setShowHandover] = useState(false);

    // ========================================
    // INITIALIZE CONVERSATIONS
    // ========================================

    useEffect(() => {

        let cancelled = false;

        const initializeChat = async () => {

            const list = await loadConversations();

            if (cancelled) return;

            if (!list.length) {

                setShowMobileChat(false);

                return;
            }

            const targetConversation = requestedConversationId
                ? list.find(
                    (chat) =>
                        String(chat.id) ===
                        String(requestedConversationId)
                )
                : null;

            const selectedConversation =
                targetConversation || list[0];

            setMessage("");
            setShowMobileChat(true);

            await selectChat(selectedConversation);

        };

        initializeChat();

        return () => {
            cancelled = true;
        };

    }, [
        loadConversations,
        selectChat,
        requestedConversationId,
    ]);

    // ========================================
    // FILTER CONVERSATIONS
    // ========================================

    const filteredConversations = useMemo(() => {

        const query = search.toLowerCase().trim();

        return conversations.filter((chat) => {

            const participant = getParticipant(chat);

            const name =
                getParticipantName(participant).toLowerCase();

            const item =
                getMatchItem(chat).toLowerCase();

            return (
                name.includes(query) ||
                item.includes(query)
            );

        });

    }, [conversations, search]);

    // ========================================
    // SELECT CHAT
    // ========================================

    const handleChatSelect = async (chat) => {

        setMessage("");
        setShowMobileChat(true);
        setShowHandover(false);

        await selectChat(chat);

    };

    // ========================================
    // SEND MESSAGE
    // ========================================

    const handleSendMessage = async (e) => {

        e.preventDefault();

        const messageText = message.trim();

        if (
            !messageText ||
            !activeChat ||
            sending
        ) {
            return;
        }

        const success = await sendMessage(messageText);

        if (success) {
            setMessage("");
        }

    };

    // ========================================
    // ACTIVE CHAT INFORMATION
    // ========================================

    const activeName = activeChat
        ? getParticipantName(getParticipant(activeChat))
        : "Select a Conversation";

    const activeInitials = getInitials(activeName);

    const activeItem = activeChat
        ? getMatchItem(activeChat)
        : "No item selected";

    const activeParticipant = activeChat
        ? getParticipant(activeChat)
        : {};

    const currentUserId = getCurrentUserId(activeChat);

    const activeMatchId = getConversationMatchId(activeChat);

    // ========================================
    // MESSAGE LIST
    // ========================================

    const displayMessages = messages
        .filter((msg) => getMessageText(msg).trim() !== "")
        .map((msg, index) => {

            const isMine = getSenderIsMe(
                msg,
                currentUserId
            );

            return {
                ...msg,
                id: msg.id ?? `message-${index}`,
                text: getMessageText(msg),
                time: getMessageTime(msg),
                sender: isMine ? "me" : "other",
            };

        });

    // ========================================
    // CLOSE HANDOVER MODAL
    // ========================================

    const closeHandover = () => {
        setShowHandover(false);
    };

    // ========================================
    // RENDER
    // ========================================

    return (

        <div className="findora-chat-page">

            {/* PAGE HEADER */}

            <div className="chat-page-heading">

                <div>

                    <div className="chat-breadcrumb">
                        <span>Workspace</span>
                        <span>/</span>
                        <span>Messages</span>
                    </div>

                    <h1>Messages</h1>

                    <p>
                        Connect with people and recover lost belongings.
                    </p>

                </div>

                <div className="chat-heading-status">

                    <span className="chat-status-dot"></span>

                    Messaging Center

                </div>

            </div>

            {/* CHAT WORKSPACE */}

            <div
                className={`chat-workspace ${
                    showMobileChat ? "mobile-chat-open" : ""
                }`}
            >

                {/* LEFT SIDEBAR */}

                <aside className="chat-sidebar">

                    <div className="chat-sidebar-top">

                        <div>
                            <h2>Conversations</h2>

                            <p>
                                {conversations.length} active conversations
                            </p>
                        </div>

                        <button
                            type="button"
                            className="chat-icon-button"
                            title="More options"
                        >
                            <MoreVertical size={19} />
                        </button>

                    </div>

                    {/* SEARCH */}

                    <div className="chat-search-box">

                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search conversations..."
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                        />

                    </div>

                    <div className="chat-list-heading">

                        <span>ALL MESSAGES</span>

                        <span className="chat-count">
                            {conversations.length}
                        </span>

                    </div>

                    {/* CONVERSATION LIST */}

                    <div className="chat-conversation-list">

                        {loading && conversations.length === 0 ? (

                            <div className="chat-empty-search">

                                <LoaderCircle
                                    size={25}
                                    className="chat-loading-icon"
                                />

                                <p>Loading conversations...</p>

                            </div>

                        ) : filteredConversations.length > 0 ? (

                            filteredConversations.map((chat) => {

                                const participant =
                                    getParticipant(chat);

                                const name =
                                    getParticipantName(participant);

                                const initials =
                                    getInitials(name);

                                const lastMessage =
                                    chat?.last_message?.content ||
                                    chat?.last_message?.text ||
                                    (
                                        typeof chat?.last_message === "string"
                                            ? chat.last_message
                                            : "Start a conversation"
                                    );

                                const unread =
                                    chat?.unread_count || 0;

                                return (

                                    <button
                                        type="button"
                                        key={chat.id}
                                        className={`chat-conversation-item ${
                                            String(activeChat?.id) ===
                                            String(chat.id)
                                                ? "active"
                                                : ""
                                        }`}
                                        onClick={() =>
                                            handleChatSelect(chat)
                                        }
                                    >

                                        <div className="chat-avatar blue">
                                            {initials}
                                        </div>

                                        <div className="conversation-info">

                                            <div className="conversation-top">

                                                <h3>{name}</h3>

                                                <span className="conversation-time">
                                                    {getMessageTime(
                                                        chat?.last_message
                                                    )}
                                                </span>

                                            </div>

                                            <p className="conversation-item-name">
                                                {getMatchItem(chat)}
                                            </p>

                                            <div className="conversation-bottom">

                                                <span>{lastMessage}</span>

                                                {unread > 0 && (
                                                    <span className="unread-count">
                                                        {unread}
                                                    </span>
                                                )}

                                            </div>

                                        </div>

                                    </button>

                                );

                            })

                        ) : (

                            <div className="chat-empty-search">

                                <MessageCircle size={28} />

                                <p>
                                    {search
                                        ? "No conversations found"
                                        : "No conversations available"}
                                </p>

                            </div>

                        )}

                    </div>

                    <div className="chat-sidebar-footer">

                        <ShieldCheck size={17} />

                        <span>
                            Your conversations are private.
                        </span>

                    </div>

                </aside>

                {/* CENTER CHAT AREA */}

                <main className="chat-main">

                    {activeChat ? (

                        <>

                            {/* CHAT HEADER */}

                            <div className="active-chat-header">

                                <div className="active-chat-user">

                                    <button
                                        type="button"
                                        className="chat-back-button"
                                        onClick={() =>
                                            setShowMobileChat(false)
                                        }
                                        title="Back to conversations"
                                    >
                                        <ArrowLeft size={20} />
                                    </button>

                                    <div className="chat-avatar blue">
                                        {activeInitials}
                                    </div>

                                    <div>

                                        <h3>{activeName}</h3>

                                        <span className="active-user-status">

                                            <span className="chat-status-dot"></span>

                                            Connected on Findora

                                        </span>

                                    </div>

                                </div>

                                <div className="active-chat-actions">

                                    {activeMatchId && (

                                        <button
                                            type="button"
                                            className="chat-handover-button"
                                            title="View item handover status"
                                            onClick={() =>
                                                setShowHandover(true)
                                            }
                                        >
                                            <Handshake size={17} />
                                            <span>Item Handover</span>
                                        </button>

                                    )}

                                    <button
                                        type="button"
                                        className="chat-icon-button"
                                        title="Voice call"
                                    >
                                        <Phone size={18} />
                                    </button>

                                    <button
                                        type="button"
                                        className="chat-icon-button"
                                        title="Video call"
                                    >
                                        <Video size={19} />
                                    </button>

                                    <button
                                        type="button"
                                        className={`chat-icon-button ${
                                            showDetails ? "selected" : ""
                                        }`}
                                        title="Conversation details"
                                        onClick={() =>
                                            setShowDetails(!showDetails)
                                        }
                                    >
                                        <Info size={19} />
                                    </button>

                                    <button
                                        type="button"
                                        className="chat-icon-button"
                                        title="More"
                                    >
                                        <MoreVertical size={19} />
                                    </button>

                                </div>

                            </div>

                            {/* MATCHED ITEM */}

                            <div className="matched-item-banner">

                                <div className="matched-item-icon">
                                    <MessageCircle size={20} />
                                </div>

                                <div className="matched-item-info">

                                    <span>CONVERSATION ABOUT</span>

                                    <h4>{activeItem}</h4>

                                </div>

                                <span className="match-connected-badge">
                                    Match Connected
                                </span>

                            </div>

                            {/* MESSAGES */}

                            <div className="chat-message-area">

                                <div className="chat-date-divider">
                                    <span>Conversation</span>
                                </div>

                                {loading ? (

                                    <div className="chat-empty-search">

                                        <LoaderCircle
                                            size={25}
                                            className="chat-loading-icon"
                                        />

                                        <p>Loading messages...</p>

                                    </div>

                                ) : displayMessages.length > 0 ? (

                                    displayMessages.map((msg) => (

                                        <div
                                            key={msg.id}
                                            className={`message-row ${
                                                msg.sender === "me"
                                                    ? "sent"
                                                    : "received"
                                            }`}
                                        >

                                            {msg.sender === "other" && (

                                                <div className="message-avatar blue">
                                                    {activeInitials}
                                                </div>

                                            )}

                                            <div className="message-content">

                                                <div className="message-bubble">
                                                    {msg.text}
                                                </div>

                                                <div className="message-meta">

                                                    <span>{msg.time}</span>

                                                    {msg.sender === "me" && (

                                                        <span
                                                            className={`message-read-status ${
                                                                msg.is_read
                                                                    ? "seen"
                                                                    : "sent"
                                                            }`}
                                                        >

                                                            <CheckCheck size={15} />

                                                            <span>
                                                                {msg.is_read
                                                                    ? "Seen"
                                                                    : "Sent"}
                                                            </span>

                                                        </span>

                                                    )}

                                                </div>

                                            </div>

                                        </div>

                                    ))

                                ) : (

                                    <div className="chat-empty-search">

                                        <MessageCircle size={28} />

                                        <p>
                                            No messages yet. Start chatting!
                                        </p>

                                    </div>

                                )}

                            </div>

                            {/* MESSAGE INPUT */}

                            <form
                                className="chat-message-input-area"
                                onSubmit={handleSendMessage}
                            >

                                <div className="message-input-toolbar">

                                    <button type="button" title="Attach file">
                                        <Paperclip size={19} />
                                    </button>

                                    <button type="button" title="Image">
                                        <Image size={19} />
                                    </button>

                                    <button type="button" title="Document">
                                        <FileText size={19} />
                                    </button>

                                    <button type="button" title="Emoji">
                                        <Smile size={19} />
                                    </button>

                                </div>

                                <div className="message-input-row">

                                    <input
                                        type="text"
                                        placeholder="Write your message..."
                                        value={message}
                                        onChange={(e) =>
                                            setMessage(e.target.value)
                                        }
                                        disabled={sending}
                                    />

                                    <button
                                        type="submit"
                                        className="send-message-button"
                                        disabled={
                                            !message.trim() || sending
                                        }
                                    >

                                        {sending ? (

                                            <LoaderCircle
                                                size={18}
                                                className="chat-send-loader"
                                            />

                                        ) : (

                                            <Send size={18} />

                                        )}

                                    </button>

                                </div>

                                <p className="chat-input-hint">
                                    Press Enter to send your message.
                                </p>

                            </form>

                            {/* HANDOVER MODAL */}

                            {showHandover && activeMatchId && (

                                <div
                                    className="handover-modal-overlay"
                                    onClick={closeHandover}
                                >

                                    <div
                                        className="handover-modal"
                                        onClick={(e) =>
                                            e.stopPropagation()
                                        }
                                    >

                                        <div className="handover-modal-header">

                                            <div>
                                                <Handshake size={20} />

                                                <h3>
                                                    Item Handover
                                                </h3>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={closeHandover}
                                                aria-label="Close handover"
                                            >
                                                <X size={20} />
                                            </button>

                                        </div>

                                        <div className="handover-modal-content">

                                            <HandoverConfirmation
                                                matchId={activeMatchId}
                                            />

                                        </div>

                                    </div>

                                </div>

                            )}

                        </>

                    ) : (

                        <div className="chat-no-selection">

                            <div className="chat-no-selection-icon">
                                <MessageCircle size={38} />
                            </div>

                            <h2>Welcome to Findora Chat</h2>

                            <p>
                                {loading
                                    ? "Loading your conversations..."
                                    : "Select a conversation to start messaging."}
                            </p>

                        </div>

                    )}

                </main>

                {/* RIGHT DETAILS PANEL */}

                {showDetails && activeChat && (

                    <aside className="chat-details-panel">

                        <div className="chat-details-heading">

                            <h3>Details</h3>

                            <button
                                type="button"
                                className="chat-icon-button"
                                onClick={() =>
                                    setShowDetails(false)
                                }
                            >
                                <MoreVertical size={18} />
                            </button>

                        </div>

                        <div className="chat-profile">

                            <div className="chat-profile-avatar blue">
                                {activeInitials}
                            </div>

                            <h3>{activeName}</h3>

                            <p>
                                {activeParticipant?.email ||
                                    activeParticipant?.username ||
                                    "Findora Community Member"}
                            </p>

                            <span className="verified-member">

                                <ShieldCheck size={14} />

                                Findora Member

                            </span>

                        </div>

                        <div className="details-divider"></div>

                        <div className="details-section">

                            <div className="details-section-title">

                                <Pin size={16} />

                                <h4>Matched Item</h4>

                            </div>

                            <div className="matched-item-card">

                                <div className="matched-item-placeholder">
                                    <MessageCircle size={30} />
                                </div>

                                <div>

                                    <h4>{activeItem}</h4>

                                    <p>Lost & Found Match</p>

                                </div>

                            </div>

                        </div>

                        <div className="details-divider"></div>

                        <div className="details-section">

                            <h4 className="details-section-label">
                                QUICK ACTIONS
                            </h4>

                            <button
                                type="button"
                                className="details-action"
                            >
                                <Bell size={17} />
                                Notifications
                            </button>

                            <button
                                type="button"
                                className="details-action"
                            >
                                <ShieldCheck size={17} />
                                Safety & Privacy
                            </button>

                        </div>

                        <div className="chat-safety-card">

                            <ShieldCheck size={20} />

                            <div>

                                <h4>Stay Safe</h4>

                                <p>
                                    Never share passwords or sensitive
                                    personal information in chat.
                                </p>

                            </div>

                        </div>

                    </aside>

                )}

            </div>

            {/* API ERROR */}

            {error && (
                <div className="chat-api-error">
                    {error}
                </div>
            )}

        </div>

    );

}

export default Chat;
