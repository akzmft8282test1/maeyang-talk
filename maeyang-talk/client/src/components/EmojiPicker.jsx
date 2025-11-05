import React, { useState } from "react";
import "../styles/emoji.css";

export default function EmojiPicker({ onSelect }) {
  const [visible, setVisible] = useState(false);
  const emojis = [
    "/emoticon/smile.png",
    "/emoticon/heart.png",
    "/emoticon/sad.png",
    "/emoticon/thumbs.png",
  ];

  return (
    <div className="emoji-picker">
      <button onClick={() => setVisible(!visible)}>😀</button>
      {visible && (
        <div className="emoji-panel">
          {emojis.map((src, i) => (
            <img
              key={i}
              src={src}
              alt="emoji"
              onClick={() => {
                onSelect(src);
                setVisible(false);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
