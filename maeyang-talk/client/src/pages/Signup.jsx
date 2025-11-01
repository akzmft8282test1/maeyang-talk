import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import InputField from "../components/InputField";
import Button from "../components/Button";

export default function Signup() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [birthDate, setBirthDate] = useState("");

  const handleSignup = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        display_name: displayName,
        birth_date: birthDate,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem("token", data.token);
      navigate("/");
    } else {
      alert(data.error || "회원가입 실패");
    }
  };

  return (
    <div className="form-container">
      <h2>회원가입</h2>
      <form onSubmit={handleSignup}>
        <InputField
          label="이메일"
          type="email"
          value={email}
          onChange={setEmail}
        />
        <InputField
          label="비밀번호"
          type="password"
          value={password}
          onChange={setPassword}
        />
        <InputField
          label="닉네임"
          type="text"
          value={displayName}
          onChange={setDisplayName}
        />
        <InputField
          label="생년월일"
          type="date"
          value={birthDate}
          onChange={setBirthDate}
        />
        <Button type="submit" text="가입하기" />
        <p onClick={() => navigate("/login")} className="link">
          이미 계정이 있나요?
        </p>
      </form>
    </div>
  );
}
