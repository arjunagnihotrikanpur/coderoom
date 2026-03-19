import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:3000";

const socket = io(SOCKET_URL);
export default function RoomEntry() {
  const [roomId, setRoomId] = useState("");
  const [error, setError] = useState("");
  const [focused, setFocused] = useState(false);
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    setTimeout(() => setMounted(true), 50);
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmed = roomId.trim();

    if (!trimmed) {
      setError("Room ID cannot be empty.");
      return;
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
      setError("Only letters, numbers, hyphens, and underscores allowed.");
      return;
    }

    socket.emit("join_room", trimmed);

    navigate(`/editor/${trimmed}`);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600&family=Space+Grotesk:wght@300;400;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          background: #080b0f;
          min-height: 100vh;
          font-family: 'IBM Plex Mono', monospace;
        }

        .room-root {
          min-height: 100vh;
          background: #080b0f;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          opacity: 0;
          transform: translateY(12px);
          transition: opacity 0.5s ease, transform 0.5s ease;
        }

        .room-root.mounted {
          opacity: 1;
          transform: translateY(0);
        }

        /* grid background */
        .room-root::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(0,255,128,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,255,128,0.04) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
        }

        /* radial glow */
        .room-root::after {
          content: '';
          position: absolute;
          width: 600px;
          height: 600px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(0,255,128,0.06) 0%, transparent 70%);
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
        }

        .card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 480px;
          padding: 0 24px;
        }

        .corner-badge {
          font-size: 10px;
          letter-spacing: 0.15em;
          color: rgba(0,255,128,0.45);
          text-transform: uppercase;
          margin-bottom: 32px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .corner-badge::before {
          content: '';
          display: inline-block;
          width: 6px;
          height: 6px;
          background: #00ff80;
          border-radius: 50%;
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.85); }
        }

        .headline {
          font-family: 'IBM Plex Mono', monospace;
          font-size: clamp(28px, 6vw, 42px);
          font-weight: 600;
          color: #f0f4f0;
          line-height: 1.15;
          letter-spacing: -0.02em;
          margin-bottom: 10px;
        }

        .headline span {
          color: #00ff80;
        }

        .subtitle {
          font-size: 13px;
          color: rgba(180,200,185,0.5);
          letter-spacing: 0.03em;
          margin-bottom: 44px;
          font-weight: 300;
          line-height: 1.6;
        }

        .input-group {
          position: relative;
          margin-bottom: 20px;
        }

        .input-label {
          display: block;
          font-size: 10px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(0,255,128,0.6);
          margin-bottom: 10px;
        }

        .input-wrap {
          position: relative;
        }

        .input-wrap::before {
          content: '>';
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #00ff80;
          font-size: 14px;
          font-family: 'IBM Plex Mono', monospace;
          pointer-events: none;
          transition: color 0.2s;
        }

        .room-input {
          width: 100%;
          background: rgba(0,255,128,0.03);
          border: 1px solid rgba(0,255,128,0.15);
          border-radius: 4px;
          padding: 14px 16px 14px 34px;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 15px;
          font-weight: 400;
          color: #e8f4e8;
          outline: none;
          letter-spacing: 0.05em;
          transition: border-color 0.25s, background 0.25s, box-shadow 0.25s;
          caret-color: #00ff80;
        }

        .room-input::placeholder {
          color: rgba(0,255,128,0.2);
          letter-spacing: 0.1em;
        }

        .room-input:focus {
          border-color: rgba(0,255,128,0.55);
          background: rgba(0,255,128,0.06);
          box-shadow: 0 0 0 3px rgba(0,255,128,0.08), 0 0 20px rgba(0,255,128,0.05);
        }

        .error-msg {
          font-size: 11px;
          color: #ff5f5f;
          letter-spacing: 0.05em;
          margin-top: 8px;
          min-height: 16px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .error-msg::before {
          content: '!';
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          border: 1px solid #ff5f5f;
          font-size: 9px;
          font-weight: 600;
          flex-shrink: 0;
        }

        .submit-btn {
          width: 100%;
          margin-top: 8px;
          padding: 14px 24px;
          background: #00ff80;
          color: #050a07;
          border: none;
          border-radius: 4px;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
        }

        .submit-btn:hover {
          background: #33ff99;
          box-shadow: 0 0 24px rgba(0,255,128,0.3);
          transform: translateY(-1px);
        }

        .submit-btn:active {
          transform: translateY(0);
          box-shadow: none;
        }

        .footer-hint {
          margin-top: 32px;
          font-size: 11px;
          color: rgba(120,150,125,0.35);
          letter-spacing: 0.08em;
          text-align: center;
          line-height: 1.8;
        }

        .scanline {
          position: absolute;
          inset: 0;
          background: repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0,0,0,0.03) 2px,
            rgba(0,0,0,0.03) 4px
          );
          pointer-events: none;
          z-index: 0;
          opacity: 0.5;
        }

        .version-tag {
          position: fixed;
          bottom: 20px;
          right: 20px;
          font-size: 10px;
          letter-spacing: 0.1em;
          color: rgba(0,255,128,0.2);
          font-family: 'IBM Plex Mono', monospace;
        }
      `}</style>

      <div className={`room-root ${mounted ? "mounted" : ""}`}>
        <div className="scanline" />

        <div className="card">
          <div className="corner-badge">collab / live</div>

          <h1 className="headline">
            Enter
            <br />
            Room <span>_ID</span>
          </h1>
          <p className="subtitle">
            Join a collaborative coding session.
            <br />
            Enter a room ID to sync in real-time.
          </p>

          <form onSubmit={handleSubmit} autoComplete="off">
            <div className="input-group">
              <label className="input-label" htmlFor="roomId">
                Room Identifier
              </label>
              <div className="input-wrap">
                <input
                  ref={inputRef}
                  id="roomId"
                  className="room-input"
                  type="text"
                  value={roomId}
                  onChange={(e) => {
                    setRoomId(e.target.value);
                    if (error) setError("");
                  }}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  placeholder="my-room-123"
                  spellCheck={false}
                />
              </div>
              {error && <div className="error-msg">{error}</div>}
            </div>

            <button type="submit" className="submit-btn">
              Connect to Room →
            </button>
          </form>

          <p className="footer-hint">
            Room IDs use letters, numbers, hyphens & underscores
            <br />
            Anyone with the same ID joins the same session
          </p>
        </div>

        <div className="version-tag">v1.0.0 · collab-edit</div>
      </div>
    </>
  );
}
