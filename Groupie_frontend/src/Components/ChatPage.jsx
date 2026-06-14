import React, { useEffect, useState, useRef } from 'react';
import { MdAttachFile, MdSend } from 'react-icons/md';
import { MdFileDownload, MdCallEnd } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { useChatContext } from '../contexts/ChatContext.jsx';
import toast from 'react-hot-toast';
import { baseUrl } from '../config/Axios.js';
import { fetchMessagesApi, uploadFileApi } from '../services/RoomService.js';
import { timeAgo } from '../config/Helper.js';

const ChatPage = () => {

    const { roomId, currentUser, connected, setConnected, setRoomId, setCurrentUser } = useChatContext();

    const navigate = useNavigate();

    useEffect(() => {
        if (!connected) {
            navigate("/");
        }
    }, [roomId, currentUser, connected, navigate]);

    const [messages, setMessages] = React.useState([]);
    const [input, setInput] = useState("");
    const inputRef = useRef(null);
    const chatBoxRef = useRef(null);
    const [stompClient, setStompClient] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);

    //page init:
    //messages load

    useEffect(() => {

        async function fetchMessages() {
            try {
                const messages = await fetchMessagesApi(roomId);
                setMessages(messages);
            } catch (error) {
                console.error(error);
            }
        }

        if (connected) {
            fetchMessages();
        }

    }, [connected, roomId]);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];

        if (!file) return;

        try {
            const response = await uploadFileApi(
                file,
                roomId,
                currentUser
            );

            toast.success("File uploaded");

            if (stompClient) {
                stompClient.send(
                    `/app/sendMessage/${roomId}`,
                    {},
                    JSON.stringify({
                        sender: currentUser,
                        roomId: roomId,
                        type: "FILE",
                        fileName: response.fileName,
                        fileUrl: response.fileUrl
                    })
                );
            }

        } catch (error) {
            console.error(error);
            toast.error("Upload failed");
        }
    };

    //handle logout

    function handleLogout() {
        stompClient.disconnect();
        setConnected(false);
        setRoomId("");
        setCurrentUser("");
        navigate("/")
    }


    //scroll down 

    useEffect(() => {
        if (chatBoxRef.current) {
            chatBoxRef.current.scroll({
                top: chatBoxRef.current.scrollHeight,
                behavior: "smooth"
            });
        }
    }, [messages]);

    //websocket connection

    useEffect(() => {
        let stompClient = null;
        const connectWebSocket = async () => {
            const { default: SockJS } = await import('sockjs-client');
            const { Stomp } = await import('@stomp/stompjs');

            const socket = new SockJS(`${baseUrl}/chat`);
            const client = Stomp.over(socket);
            stompClient = client;
            client.connect({}, () => {
                setStompClient(client);

                client.subscribe(`/topic/room/${roomId}`, (message) => {
                    const newMessage = JSON.parse(message.body);
                    setMessages((prevMessages) => [...prevMessages, newMessage]);
                });
            });
        };
        if (connected) {
            connectWebSocket();
        }

        return () => {
            if (stompClient) {
                stompClient.disconnect();
            }
        };
    }, [roomId]);


    //send message function
    const sendMessage = async () => {

        if (stompClient && connected && input.trim()) {
            const message = {
                sender: currentUser,
                content: input,
                roomId: roomId,
                type: "TEXT"
            };

            stompClient.send(`/app/sendMessage/${roomId}`, {}, JSON.stringify(message));
            setInput("");
        }
    };

    const getAvatarUrl = (name) => {
        return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;
    };

    return (
        <div className='min-h-screen bg-black text-white'>
            {/* header section */}
            <header className="fixed top-0 w-full z-50 bg-[#1e1f22]/90 backdrop-blur-md border-b border-[#2f3136] shadow-lg">

                <div className="flex items-center justify-between px-6 py-3">

                    {/* LEFT - Room Info */}
                    <div className="flex items-center gap-3">
                        <div className="px-3 py-1 rounded-full bg-[#2a2d31] text-xs text-[#b5bac1] border border-[#2f3136]">
                            Room
                        </div>

                        <div className="text-sm text-[#b5bac1]">
                            ID:{" "}
                            <span className="text-white font-semibold tracking-wide">
                                {roomId}
                            </span>
                        </div>
                    </div>

                    {/* CENTER - User Card */}
                    <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-[#2a2d31] border border-[#2f3136] shadow-md hover:bg-[#33363c] transition">

                        {/* Avatar */}
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold uppercase shadow">
                            {currentUser?.charAt(0) || "U"}
                        </div>

                        {/* Name */}
                        <div className="flex flex-col leading-tight">
                            <span className="text-xs text-[#b5bac1]">Logged in as</span>
                            <span className="text-white font-semibold max-w-[140px] truncate">
                                {currentUser}
                            </span>
                        </div>

                        {/* Status */}
                        <span className="w-2.5 h-2.5 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.8)]"></span>
                    </div>

                    {/* RIGHT - Leave Button */}
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 bg-red-600/90 hover:bg-red-500 text-white px-4 py-2 rounded-full font-medium transition-all duration-200 shadow-md hover:shadow-red-500/30 cursor-pointer"
                    >
                        <MdCallEnd size={18} />
                        Leave
                    </button>

                </div>
            </header>

            {/* messages container */}
            <main
  ref={chatBoxRef}
  className="py-20 w-2/3 mx-auto h-screen overflow-y-auto pb-36 bg-[#1b1c1f]"
>
  {messages.map((msg, index) => {
    const isMine = msg.sender === currentUser;

    return (
      <div
        key={index}
        className={`flex mb-3 ${isMine ? "justify-end" : "justify-start"}`}
      >
        {/* MESSAGE WRAPPER */}
        <div
          className={`flex items-end gap-2 max-w-[75%] ${
            isMine ? "flex-row-reverse" : "flex-row"
          }`}
        >
          {/* AVATAR */}
          <img
            src={getAvatarUrl(msg.sender)}
            alt={msg.sender}
            className="w-9 h-9 rounded-full shadow-md border border-[#2f3136]"
          />

          {/* MESSAGE BUBBLE */}
          <div
            className={`px-3 py-2 rounded-2xl shadow-md border border-[#2f3136] ${
              isMine
                ? "bg-gradient-to-br from-green-700 to-green-800 text-white"
                : "bg-[#2a2d31] text-white"
            }`}
          >
            {/* Sender */}
            <div className="text-[11px] text-[#b5bac1] mb-1 font-medium">
              {msg.sender}
            </div>

            {/* CONTENT */}
            {msg.type === "FILE" ? (
              <div className="flex flex-col gap-2">
                <a
                  href={`http://localhost:8080${msg.fileUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 underline break-all text-sm"
                >
                  📎 {msg.fileName}
                </a>

                <a
                  href={`http://localhost:8080${msg.fileUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-green-400 hover:text-green-300 text-sm"
                >
                  <MdFileDownload size={18} />
                  Download
                </a>
              </div>
            ) : (
              <p className="text-sm leading-relaxed break-words">
                {msg.content}
              </p>
            )}

            {/* TIME */}
            <div className="text-[10px] text-[#9aa0a6] mt-1 text-right">
              {timeAgo(msg.timestamp)}
            </div>
          </div>
        </div>
      </div>
    );
  })}
</main>
            {/* input area */}
            <div className="fixed bottom-0.5 left-2 right-10 flex justify-center bg-grey-500 ">
                <div className="w-2/3 bg-gray-800 border border-gray-700 rounded-2xl shadow-xl px-2 py-1 flex ml-3 items-end">

                    <input
                        id="file-upload"
                        type="file"
                        className="hidden"
                        onChange={handleFileChange}
                    />

                    <label
                        htmlFor="file-upload"
                        className="flex-shrink-0 p-2 rounded-full hover:bg-gray-700 cursor-pointer"
                    >
                        <MdAttachFile size={22} className="text-gray-300" />
                    </label>

                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        rows={1}
                        placeholder="Message..."
                        className="flex-1 bg-transparent text-white placeholder-gray-400 outline-none resize-none overflow-y-auto max-h-32 py-2"
                    />
                    <button
                        onClick={sendMessage}
                        className="flex-shrink-0 p-2 bottom-2 mt-1 mb-2 rounded-full bg-green-500 hover:bg-green-600 cursor-pointer"
                    >
                        <MdSend size={16} className="text-white" />
                    </button>

                </div>

            </div>
        </div>
    )
}

export default ChatPage;