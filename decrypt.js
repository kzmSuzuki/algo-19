// decrypt.js
// サーバー側で使用する復号化関数

/**
 * 復号化
 * 例：3文字シフトのシーザー暗号
 */
function decrypt(ciphertext) {
  // シーザー暗号の場合、復号化は負のシフト
  let plaintext = "";
  for (let i = 0; i < ciphertext.length; i++) {
    const char = ciphertext[i];
    const code = ciphertext.charCodeAt(i);

    if (char.match(/[a-zA-Z]/)) {
      const base = char === char.toUpperCase() ? 65 : 97;
      const shifted = (code - base - 3 + 26) % 26; // +26を追加して負の値を防ぐ
      plaintext += String.fromCharCode(shifted + base);
    } else {
      plaintext += char;
    }
  }
  return plaintext;
}

module.exports = { decrypt };
