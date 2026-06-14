import React from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import chatIcon from '../assets/chat.png';
import { createRoomApi, joinRoomApi } from '../services/RoomService';
import { useChatContext } from '../contexts/ChatContext.jsx';

const JoinCreateChat = () => {
  const [details, setDetails] = React.useState({
    userName: "",
    roomId: ""
  });

  const {
    setRoomId,
    setCurrentUser,
    setConnected
  } = useChatContext();

  const navigate = useNavigate();

  function handleFormInputChange(event) {
    setDetails({
      ...details,
      [event.target.name]: event.target.value
    });
  }

  function validateForm() {
    if (
      details.userName.trim() === "" ||
      details.roomId.trim() === ""
    ) {
      toast.error("Please fill in all fields", {
        position: "top-center"
      });
      return false;
    }
    return true;
  }

  // =========================
  // JOIN ROOM
  // =========================
  async function joinChat() {
    if (!validateForm()) return;

    try {
      const room = await joinRoomApi(details.roomId);

      // ✅ SUCCESS TOAST
      toast.success("Joined room successfully", {
        position: "top-center"
      });

      // Context update
      setCurrentUser(details.userName);
      setRoomId(room.roomId);
      setConnected(true);

      // Persist
      localStorage.setItem("user", JSON.stringify(details.userName));
      localStorage.setItem("roomId", room.roomId);
      localStorage.setItem("connected", "true");

      navigate("/chat");

    } catch (error) {
      const status = error?.response?.status;

      if (status === 400 || status === 404) {
        toast.error("Room doesn't exist", {
          position: "top-center"
        });
      } else {
        toast.error(
          error?.response?.data?.message || "Failed to join room",
          { position: "top-center" }
        );
      }
    }
  }

  // =========================
  // CREATE ROOM
  // =========================
  async function createRoom() {
    if (!validateForm()) return;

    try {
      const response = await createRoomApi(details.roomId);

      // ✅ SUCCESS TOAST
      toast.success("Room created successfully", {
        position: "top-center"
      });

      // Context update
      setCurrentUser(details.userName);
      setRoomId(response.roomId);
      setConnected(true);

      // Persist
      localStorage.setItem("user", JSON.stringify(details.userName));
      localStorage.setItem("roomId", response.roomId);
      localStorage.setItem("connected", "true");

      navigate("/chat");

    } catch (error) {
      const status = error?.response?.status;

      if (status === 400 || status === 409) {
        toast.error(
          "Room already exists. Please choose a different Room ID.",
          { position: "top-center" }
        );
      } else {
        toast.error("Failed to create room", {
          position: "top-center"
        });
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-black text-white p-4">
      <div className="w-full max-w-md">
        <div className="bg-gray-800 rounded-lg shadow-2xl p-8">

          {/* Header */}
          <div className="flex justify-center mb-2">
            <img src={chatIcon} alt="Chat" className="w-16 h-16 rounded-full" />
          </div>

          <h1 className="text-3xl font-bold text-center mb-2">Chat Room</h1>
          <p className="text-center text-gray-400 mb-8">
            Join or create a room to start chatting
          </p>

          {/* Form */}
          <div className="space-y-4">

            {/* Username */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Username
              </label>
              <input
                type="text"
                name="userName"
                value={details.userName}
                onChange={handleFormInputChange}
                placeholder="Enter your name"
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-blue-500 text-white placeholder-gray-400"
              />
            </div>

            {/* Room ID */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Room ID
              </label>
              <input
                type="text"
                name="roomId"
                value={details.roomId}
                onChange={handleFormInputChange}
                placeholder="Enter room ID"
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-blue-500 text-white placeholder-gray-400"
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                onClick={joinChat}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200 cursor-pointer"
              >
                Join Room
              </button>

              <button
                onClick={createRoom}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200 cursor-pointer"
              >
                Create Room
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default JoinCreateChat;