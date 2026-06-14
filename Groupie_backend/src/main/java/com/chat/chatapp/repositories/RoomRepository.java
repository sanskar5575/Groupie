package com.chat.chatapp.repositories;

import com.chat.chatapp.entities.Room;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface RoomRepository extends MongoRepository<Room,String> {

    // get room using roomId
    Room findByRoomId(String roomId);
}
