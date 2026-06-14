package com.chat.chatapp.entities;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor

public class Message {

    private String sender;
    private String content;
    private LocalDateTime timestamp;
    private String type;      // TEXT, FILE, IMAGE
    private String fileName;
    private String fileUrl;

    public Message(String sender, String content, String type, String fileName, String fileUrl){
        this.sender = sender;
        this.content = content;
        this.type = type;
        this.fileName = fileName;
        this.fileUrl = fileUrl;
        this.timestamp = LocalDateTime.now();

    }

}
