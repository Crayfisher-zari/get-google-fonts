import fs from "fs/promises";
import path from "path";
import fetch from "node-fetch";

// ===== 設定 =====
const fontCssUrl =
  "https://fonts.googleapis.com/css2?family=Libre+Barcode+39+Extended&family=Libre+Barcode+39+Extended+Text&family=Shippori+Mincho+B1&display=swap";
const outDir = "./fonts"; // フォント保存先
const outCss = "./fonts/local-fonts.css"; // ローカル用CSS出力先
// =================

await fs.mkdir(outDir, { recursive: true });

// Google Fonts の CSS を取得
const cssRes = await fetch(fontCssUrl, {
  headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36" }, // ←これ重要
});
let css = await cssRes.text();

// CSS 内の URL を抽出
const urlRegex = /url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g;

const downloaded = [];

let match;
while ((match = urlRegex.exec(css)) !== null) {
  const fileUrl = match[1];
  const fileName = path.basename(new URL(fileUrl).pathname);

  console.log("Downloading:", fileName);

  const res = await fetch(fileUrl);
  const arrayBuffer = await res.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const filePath = path.join(outDir, fileName);
  await fs.writeFile(filePath, buffer);

  downloaded.push({ fileUrl, fileName });
}

// CSS 内のパスをローカル向けに書き換え
for (const { fileUrl, fileName } of downloaded) {
  css = css.replace(fileUrl, `./${fileName}`);
}

await fs.writeFile(outCss, css);

console.log("Done!");
console.log("Saved CSS:", outCss);
console.log("Saved font files:", downloaded.length);
