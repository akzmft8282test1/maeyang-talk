import React, { useState } from "react";
import axios from "axios";
import "../styles/fileupload.css";

export default function FileUpload({ onUpload }) {
  const [uploading, setUploading] = useState(false);
  const token = localStorage.getItem("token");

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);

    const form = new FormData();
    form.append("file", file);

    try {
      const { data } = await axios.post(
        "http://localhost:3000/api/files/upload",
        form,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      onUpload(data.fileUrl);
    } catch (err) {
      console.error(err);
      alert("파일 업로드 실패");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="file-upload">
      <label htmlFor="file-input" className={uploading ? "uploading" : ""}>
        📎 파일 첨부
      </label>
      <input id="file-input" type="file" onChange={handleUpload} hidden />
    </div>
  );
}
