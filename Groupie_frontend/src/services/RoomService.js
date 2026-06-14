import { httpClient } from '../config/Axios';

const createRoomApi = async (roomDetail) => {
    const response = await httpClient.post('/api/v1/rooms', roomDetail, {
        headers: {
            'Content-Type': 'plain/text'
        }
    });
    return response.data;
};

export const uploadFileApi = async (selectedFile, roomId, currentUser) => {
    const formData = new FormData();

    formData.append("file", selectedFile);
    formData.append("roomId", roomId);
    formData.append("sender", currentUser);

    const response = await httpClient.post(
    `/api/v1/rooms/${roomId}/upload`,
    formData,
    {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    }
);

    return response.data;
};


export const joinRoomApi = async (roomId) => {
    const response = await httpClient.get(`/api/v1/rooms/${roomId}`);
    return response.data;
};
        
export const fetchMessagesApi = async (roomId,size=50,page=0) => {
    const response = await httpClient.get(`/api/v1/rooms/${roomId}/messages?size=${size}&page=${page}`);
    return response.data;
}


export { createRoomApi };