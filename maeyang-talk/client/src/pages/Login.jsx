import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import InputField from "../components/InputField";
import Button from "../components/Button";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem("token", data.token);
      navigate("/");
    } else {
      alert(data.error || "로그인 실패");
    }
  };

  return (
    <div className="form-container">
      <h2>로그인</h2>
      <form onSubmit={handleLogin}>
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
        <Button type="submit" text="로그인" />
        <p onClick={() => navigate("/signup")} className="link">
          회원가입하기
        </p>
      </form>
    </div>
  );
}
