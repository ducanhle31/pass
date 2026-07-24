import { useState } from "react";
import "./App.css";

// Chuyển ArrayBuffer -> base64
function bufToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

// Sinh salt ngẫu nhiên an toàn (thay cho Math.random)
function randomSaltBase64(len: number): string {
  const arr = new Uint8Array(len);
  crypto.getRandomValues(arr);
  return bufToBase64(arr.buffer);
}

// Chấm điểm độ mạnh mật khẩu (0-4)
function scorePassword(pw: string): number {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
}

const STRENGTH_LABEL = ["Rất yếu", "Yếu", "Trung bình", "Mạnh", "Rất mạnh"];

// Hàm băm PBKDF2-SHA256 + Salt, chỉ dùng 1 lần, không cần đối chiếu ngược lại.
// Salt được gắn liền trong kết quả trả về theo dạng "salt:hash".
async function hashPassword(password: string): Promise<string> {
  const iterations = 150000;
  const salt = randomSaltBase64(16); // salt ngẫu nhiên, an toàn về mật mã
  const enc = new TextEncoder();
  const saltBytes = Uint8Array.from(atob(salt), (c) => c.charCodeAt(0));

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derived = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: saltBytes, iterations, hash: "SHA-256" },
    keyMaterial,
    256
  );

  return `${salt}:${bufToBase64(derived)}`;
}

function App() {
  const [password, setPassword] = useState("");
  const [hash, setHash] = useState("");
  const [loading, setLoading] = useState(false);

  const handleHash = async () => {
    if (!password) {
      setHash("⚠️ Vui lòng nhập mật khẩu trước.");
      return;
    }
    setLoading(true);
    const hashed = await hashPassword(password);
    setHash(hashed);
    setLoading(false);
  };

  const strength = scorePassword(password);

  return (
    <>
      <div className="card">
        <h2>Password Hasher (PBKDF2-SHA256 + Salt, băm 1 lần)</h2>
        <input
          type="password"
          placeholder="Nhập mật khẩu..."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ padding: "8px", marginRight: "8px" }}
        />
        <button onClick={handleHash} disabled={loading} style={{ padding: "8px" }}>
          {loading ? "Đang băm..." : "Băm mật khẩu"}
        </button>

        {password && (
          <p style={{ margin: "8px 0 0", fontSize: "13px" }}>
            Độ mạnh: <strong>{STRENGTH_LABEL[strength]}</strong>
          </p>
        )}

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
