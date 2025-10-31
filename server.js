// server.js
const http = require("http");
const fs = require("fs");
const path = require("path");
const { decrypt } = require("./decrypt"); // 相対パスに修正

const PORT = 8000;
const PUBLIC_DIR = path.join(__dirname, "public");

// MIMEタイプの設定
const MIME_TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".gif": "image/gif",
};

/**
 * 静的ファイルを提供する関数
 */
function serveStaticFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<h1>404 - ファイルが見つかりません</h1>");
      return;
    }

    const ext = path.extname(filePath);
    const contentType = MIME_TYPES[ext] || "text/plain";

    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  // URLのパース
  const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = parsedUrl.pathname;

  console.log(`${req.method} ${pathname}`);

  // ルーティング
  if (req.method === "GET") {
    // メインページ
    if (pathname === "/") {
      serveStaticFile(res, path.join(PUBLIC_DIR, "index.html"));
    }
    // 静的ファイル（CSS, JS）
    else if (pathname.startsWith("/")) {
      const filePath = path.join(PUBLIC_DIR, pathname);

      // セキュリティチェック: ディレクトリトラバーサル攻撃を防ぐ
      if (!filePath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403, { "Content-Type": "text/html; charset=utf-8" });
        res.end("<h1>403 - アクセス禁止</h1>");
        return;
      }

      serveStaticFile(res, filePath);
    }
  }
  // POST: 暗号文の受信と復号化
  else if (req.method === "POST" && pathname === "/receive") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      try {
        const params = new URLSearchParams(body);
        const ciphertext = params.get("ciphertext");
        const originalLength = params.get("original_length");

        if (!ciphertext) {
          throw new Error("暗号文または鍵が不足しています");
        }

        // サーバー側で復号化
        const plaintext = decrypt(ciphertext);

        // ログに記録
        console.log("\n========================================");
        console.log("📨 サーバーが受信");
        console.log("========================================");
        console.log("🔒 受信した暗号文:", ciphertext);
        console.log("🔓 復号化結果:", plaintext);
        console.log("📏 元の長さ:", originalLength, "文字");
        console.log("📏 復号後の長さ:", plaintext.length, "文字");
        console.log("");
        console.log("💡 Wiresharkチェックポイント:");
        console.log("   → 通信データには暗号文しか含まれていない");
        console.log("   → 元のメッセージ（平文）は見えない");
        console.log("========================================\n");

        // JSONレスポンスを返す
        res.writeHead(200, {
          "Content-Type": "application/json; charset=utf-8",
          "Access-Control-Allow-Origin": "*",
        });
        res.end(
          JSON.stringify({
            success: true,
            ciphertext: ciphertext,
            plaintext: plaintext,
          })
        );
      } catch (error) {
        console.error("エラー:", error.message);
        res.writeHead(400, {
          "Content-Type": "application/json; charset=utf-8",
        });
        res.end(
          JSON.stringify({
            success: false,
            error: error.message,
          })
        );
      }
    });
  }
  // 404 Not Found
  else {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end("<h1>404 - ページが見つかりません</h1>");
  }
});

server.listen(PORT, () => {
  console.log("\n========================================");
  console.log("🔐 クライアント側暗号化サーバー起動");
  console.log("========================================");
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`📂 静的ファイル: ${PUBLIC_DIR}`);
  console.log("");
  console.log("💡 この演習のポイント:");
  console.log("   1. ブラウザ（JavaScript）で暗号化");
  console.log("   2. 暗号文をサーバーに送信");
  console.log("   3. サーバーで復号化");
  console.log("");
  console.log("🔍 Wiresharkで確認すること:");
  console.log("   → 通信データは暗号文のみ");
  console.log("   → 元のメッセージは見えない");
  console.log("========================================\n");
});

// エラーハンドリング
server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`❌ エラー: ポート ${PORT} は既に使用されています`);
    console.error(
      "   別のポートを使用するか、既存のプロセスを終了してください"
    );
  } else {
    console.error("❌ サーバーエラー:", error);
  }
});
