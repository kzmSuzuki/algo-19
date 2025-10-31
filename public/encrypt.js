// encrypt.js

/**
 * クライアント側の暗号化関数
 * TODO: 学生が自分のアルゴリズムを実装
 * サーバー側（decrypt.js）と逆のアルゴリズムにすること！
 */
function encrypt(plaintext) {
  let ciphertext = "";

  for (let i = 0; i < plaintext.length; i++) {
    const char = plaintext[i];
    const code = plaintext.charCodeAt(i);

    if (char.match(/[a-zA-Z]/)) {
      const base = char === char.toUpperCase() ? 65 : 97;
      const shifted = (code - base + 3) % 26;
      ciphertext += String.fromCharCode(shifted + base);
    } else {
      ciphertext += char;
    }
  }

  return ciphertext;
}

/**
 * 暗号化して送信
 */
function encryptAndSend() {
  const plaintext = document.getElementById("password").value;

  if (!plaintext) {
    alert("メッセージを入力してください");
    return;
  }

  // クライアント側で暗号化
  const ciphertext = encrypt(plaintext);

  console.log("=== クライアント側処理 ===");
  console.log("平文:", plaintext);
  console.log("暗号文:", ciphertext);
  console.log("→ この暗号文を送信します");

  // 暗号文を送信（平文は送らない！）
  const formData = new URLSearchParams();
  formData.append("ciphertext", ciphertext);
  formData.append("original_length", plaintext.length); // デバッグ用

  fetch("/receive", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData.toString(),
  })
    .then((response) => response.json())
    .then((data) => {
      // 結果ページに遷移
      showResult(data);
    })
    .catch((error) => {
      alert("送信エラー: " + error);
      console.error("Error:", error);
    });
}

/**
 * 結果を表示
 */
function showResult(data) {
  const resultHTML = `
        <div class="result-container">
            <div class="result-box">
                <h1>✅ 復号化完了</h1>
                
                <h3>🔒 サーバーが受信した暗号文:</h3>
                <div class="box encrypted">${data.ciphertext}</div>
                
                <h3>🔓 サーバーで復号化した平文:</h3>
                <div class="box decrypted">${data.plaintext}</div>
                
                <div class="wireshark-info">
                    <h3>🔍 Wiresharkで確認してみよう！</h3>
                    <p><strong>手順:</strong></p>
                    <ol>
                        <li>Wiresharkでこの通信をキャプチャ</li>
                        <li>フィルタ: <code>http.request.method == "POST"</code></li>
                        <li>パケットを右クリック → Follow → HTTP Stream</li>
                    </ol>
                    <p><strong>確認ポイント:</strong></p>
                    <ul>
                        <li>✅ 暗号文が見える: <code>${data.ciphertext}</code></li>
                        <li>❌ 元のメッセージは見えない</li>
                        <li>💡 これが暗号化の効果！</li>
                    </ul>
                    <p class="warning-text">
                        ⚠️ 注意: HTTPなので暗号文自体は見えます。<br>
                        完全に安全にするにはHTTPSが必要です（第3-4回で学習）
                    </p>
                </div>
            </div>
            
            <button onclick="location.href='/'">← 別のメッセージを送る</button>
        </div>
    `;

  document.body.innerHTML = resultHTML;
}

// ページ読み込み時のイベントリスナー設定
document.addEventListener("DOMContentLoaded", function () {
  const plaintextInput = document.getElementById("plaintext");
  const keyInput = document.getElementById("key");

  if (plaintextInput && keyInput) {
    plaintextInput.addEventListener("input", updatePreview);
    keyInput.addEventListener("input", updatePreview);
  }
});
