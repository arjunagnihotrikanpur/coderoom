import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Editor from "@monaco-editor/react";
import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:3000";

const DEFAULT_CODE = `// Welcome to the collaborative editor
// Start typing — changes sync to everyone in the room.

function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet("World"));
`;

export default function EditorPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();

  const socketRef = useRef(null);
  const editorRef = useRef(null);
  const isRemoteChange = useRef(false);
  const debounceRef = useRef(null);
  const decorationsRef = useRef({});

  const [code, setCode] = useState(DEFAULT_CODE);
  const [connected, setConnected] = useState(false);
  const [peers, setPeers] = useState(0);
  const [statusMsg, setStatusMsg] = useState("Connecting…");
  const [language, setLanguage] = useState("javascript");

  const [mounted, setMounted] = useState(false);
  const [activity, setActivity] = useState([]);

  // Activity popup
  const flashActivity = (msg) => {
    const id = Date.now();
    setActivity((prev) => [{ id, msg }, ...prev].slice(0, 6));

    setTimeout(() => {
      setActivity((prev) => prev.filter((a) => a.id !== id));
    }, 3000);
  };

  // Mount animation
  useEffect(() => {
    setTimeout(() => setMounted(true), 80);
  }, []);

  // Socket setup
  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ["websocket"] });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      setStatusMsg(`Joined #${roomId}`);

      socket.emit("join_room", roomId);
      flashActivity(`You joined #${roomId}`);
    });

    socket.on("disconnect", () => {
      setConnected(false);
      setStatusMsg("Disconnected — reconnecting…");
    });

    socket.on("room_peers", ({ count }) => {
      setPeers(count - 2); // exclude self and server
    });

    // ─── Code updates ─────────────────────────
    socket.on("code_update", ({ code }) => {
      if (!code) return;

      isRemoteChange.current = true;

      if (editorRef.current) {
        const model = editorRef.current.getModel();
        const position = editorRef.current.getPosition();

        model.setValue(code);

        if (position) editorRef.current.setPosition(position);
      } else {
        setCode(code);
      }

      flashActivity("Peer updated the document");

      setTimeout(() => {
        isRemoteChange.current = false;
      }, 0);
    });

    // ─── Live cursor updates ───────────────────
    socket.on("cursor_move", ({ socketId, position }) => {
      if (!editorRef.current || !position) return;

      const decoration = {
        range: new window.monaco.Range(
          position.lineNumber,
          position.column,
          position.lineNumber,
          position.column,
        ),
        options: {
          className: "remote-cursor",
          afterContentClassName: "remote-cursor-label",
        },
      };

      const oldDecorations = decorationsRef.current[socketId] || [];

      const newDecorations = editorRef.current.deltaDecorations(
        oldDecorations,
        [decoration],
      );

      decorationsRef.current[socketId] = newDecorations;
    });

    return () => {
      socket.disconnect();
    };
  }, [roomId]);

  // Editor changes
  const handleEditorChange = useCallback(
    (value) => {
      if (isRemoteChange.current) return;

      setCode(value);

      clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(() => {
        socketRef.current.emit("code_update", {
          roomId,
          code: value,
        });
      }, 80);
    },
    [roomId],
  );
  const handleEditorMount = (editor) => {
    editorRef.current = editor;

    editor.onDidChangeCursorPosition((e) => {
      socketRef.current.emit("cursor_move", {
        roomId,
        socketId: socketRef.current.id,
        position: e.position,
      });
    });
  };

  const LANGUAGES = [
    "javascript",
    "typescript",
    "python",
    "rust",
    "go",
    "css",
    "html",
    "json",
    "markdown",
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        html, body, #root {
          height: 100%;
          width: 100%;
          background: #0d1117;
          font-family: 'IBM Plex Mono', monospace;
          color: #c9d1d9;
          overflow: hidden;
        }

        .editor-shell {
          display: flex;
          flex-direction: column;
          height: 100vh;
          width: 100vw;
          opacity: 0;
          transition: opacity 0.4s ease;
        }

        .editor-shell.mounted {
          opacity: 1;
        }

        .topbar {
          display: flex;
          align-items: center;
          gap: 0;
          height: 42px;
          background: #161b22;
          border-bottom: 1px solid #21262d;
          flex-shrink: 0;
          padding: 0 16px;
          user-select: none;
        }

        .topbar-left {
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1;
        }

        .back-btn {
          background: none;
          border: none;
          color: rgba(140,160,150,0.5);
          cursor: pointer;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 12px;
          padding: 4px 8px;
          border-radius: 3px;
          transition: color 0.2s, background 0.2s;
          letter-spacing: 0.04em;
        }

        .back-btn:hover {
          color: #00ff80;
          background: rgba(0,255,128,0.07);
        }

        .separator {
          width: 1px;
          height: 16px;
          background: #21262d;
          margin: 0 4px;
        }

        .room-pill {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(0,255,128,0.07);
          border: 1px solid rgba(0,255,128,0.18);
          border-radius: 4px;
          padding: 3px 10px 3px 8px;
          font-size: 11px;
          letter-spacing: 0.08em;
          color: #7ee8a2;
        }

        .dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #ff5f5f;
          transition: background 0.3s;
          flex-shrink: 0;
        }

        .dot.online {
          background: #00ff80;
          box-shadow: 0 0 6px rgba(0,255,128,0.7);
          animation: dotPulse 2s ease-in-out infinite;
        }

        @keyframes dotPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .status-text {
          font-size: 11px;
          color: rgba(140,160,150,0.5);
          letter-spacing: 0.04em;
        }

        .topbar-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .lang-select {
          background: #0d1117;
          border: 1px solid #21262d;
          border-radius: 3px;
          color: rgba(180,200,185,0.65);
          font-family: 'IBM Plex Mono', monospace;
          font-size: 11px;
          padding: 3px 8px;
          cursor: pointer;
          outline: none;
          transition: border-color 0.2s, color 0.2s;
          letter-spacing: 0.05em;
        }

        .lang-select:hover, .lang-select:focus {
          border-color: rgba(0,255,128,0.3);
          color: #7ee8a2;
        }

        .peers-badge {
          font-size: 10px;
          letter-spacing: 0.1em;
          color: rgba(0,255,128,0.5);
          text-transform: uppercase;
        }

        .editor-area {
          flex: 1;
          overflow: hidden;
          position: relative;
        }

        .activity-feed {
          position: absolute;
          bottom: 40px;
          left: 16px;
          z-index: 10;
          display: flex;
          flex-direction: column;
          gap: 4px;
          pointer-events: none;
        }

        .activity-item {
          font-size: 10px;
          letter-spacing: 0.08em;
          color: rgba(0,255,128,0.6);
          background: rgba(13,17,23,0.85);
          border: 1px solid rgba(0,255,128,0.12);
          border-radius: 3px;
          padding: 3px 8px;
          backdrop-filter: blur(4px);
          animation: fadeSlideIn 0.25s ease;
        }

        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        .statusbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 24px;
          background: #00ff80;
          flex-shrink: 0;
          padding: 0 14px;
        }

        .statusbar-left, .statusbar-right {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .statusbar span {
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.1em;
          color: #050a07;
          text-transform: uppercase;
        }

        .statusbar.disconnected {
          background: #ff5f5f;
        }
          .remote-cursor {
            border-left: 2px solid #ff4d4d;
          }

          .remote-cursor-label::after {
            content: "User";
            position: absolute;
            background: #ff4d4d;
            color: white;
            font-size: 10px;
            padding: 2px 4px;
            border-radius: 3px;
            top: -18px;
            left: 2px;
          }
      `}</style>

      <div className={`editor-shell ${mounted ? "mounted" : ""}`}>
        {/* ── Top Bar ── */}
        <div className="topbar">
          <div className="topbar-left">
            <button className="back-btn" onClick={() => navigate("/")}>
              ← Leave
            </button>
            <div className="separator" />
            <div className="room-pill">
              <span className={`dot ${connected ? "online" : ""}`} />#{roomId}
            </div>
            <span className="status-text">{statusMsg}</span>
          </div>

          <div className="topbar-right">
            {peers > 0 && (
              <span className="peers-badge">
                {peers} peer{peers !== 1 ? "s" : ""}
              </span>
            )}
            <select
              className="lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              {LANGUAGES.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="editor-area">
          <Editor
            height="100%"
            language={language}
            value={code}
            onChange={handleEditorChange}
            onMount={handleEditorMount}
            theme="vs-dark"
          />

          <div className="activity-feed">
            {activity.map((a) => (
              <div key={a.id} className="activity-item">
                ▸ {a.msg}
              </div>
            ))}
          </div>
        </div>

        <div className={`statusbar ${connected ? "" : "disconnected"}`}>
          <div className="statusbar-left">
            <span>{connected ? "● Connected" : "○ Disconnected"}</span>
            <span>Room: {roomId}</span>
          </div>
          <div className="statusbar-right">
            <span>{language}</span>
            <span>UTF-8</span>
            <span>collab-edit v1.0</span>
          </div>
        </div>
      </div>
    </>
  );
}
