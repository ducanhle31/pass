import { useState } from "react";
import "./App.css";

// Random int
function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Random pick 1 ký tự từ chuỗi
function randomChar(chars: string) {
  return chars.charAt(Math.floor(Math.random() * chars.length));
}

// Hàm băm SHA-256 + Salt + Random bổ sung ký tự
async function hashPassword(password: string): Promise<string> {
  const salt = Math.random().toString(36).slice(2, 8); // salt ngẫu nhiên
  const enc = new TextEncoder();
  const data = enc.encode(password + salt);
  const digest = await crypto.subtle.digest("SHA-256", data);

  // Base64 encode
  let base64 = btoa(String.fromCharCode(...new Uint8Array(digest)));

  // Danh sách tập ký tự để random
  const charSets = {
    lower: "abcdefghijklmnopqrstuvwxyz",
    upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    digit: "0123456789",
    special: "@+_%$#&*!?",
  };

  // Đảm bảo có ít nhất mỗi loại ký tự
  if (!/[a-z]/.test(base64)) {
    const pos = randomInt(0, base64.length);
    base64 =
      base64.slice(0, pos) + randomChar(charSets.lower) + base64.slice(pos);
  }
  if (!/[A-Z]/.test(base64)) {
    const pos = randomInt(0, base64.length);
    base64 =
      base64.slice(0, pos) + randomChar(charSets.upper) + base64.slice(pos);
  }
  if (!/[0-9]/.test(base64)) {
    const pos = randomInt(0, base64.length);
    base64 =
      base64.slice(0, pos) + randomChar(charSets.digit) + base64.slice(pos);
  }
  if (!/[@+_%$#&*!?]/.test(base64)) {
    const pos = randomInt(0, base64.length);
    base64 =
      base64.slice(0, pos) + randomChar(charSets.special) + base64.slice(pos);
  }

  return base64;
}

function App() {
  const [password, setPassword] = useState("");
  const [hash, setHash] = useState("");

  const handleHash = async () => {
    if (!password) {
      setHash("⚠️ Vui lòng nhập mật khẩu trước.");
      return;
    }
    const hashed = await hashPassword(password);
    setHash(hashed);
  };

  return (
    <>
      <div className="card">
        <h2>Password Hasher (SHA-256 + Salt + Random Special)</h2>
        <input
          type="password"
          placeholder="Nhập mật khẩu..."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ padding: "8px", marginRight: "8px" }}
        />
        <button onClick={handleHash} style={{ padding: "8px" }}>
          Băm mật khẩu
        </button>
        <div style={{ marginTop: "16px", wordBreak: "break-all" }}>
          {hash && (
            <>
              <strong>Kết quả băm:</strong>
              <p>{hash}</p>
              <p>Độ dài: {hash.length} ký tự</p>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default App;
