# 台韓文化視訊交流指南（TW–KR Cultural Exchange Guide）

專為台韓學生視訊文化交流設計的**即時同步互動網站**（GitHub Pages + Google Firebase Realtime Database），支援 **台灣 1–5 人 × 韓國 1–5 人** 分組同步連線，以及 **繁體中文 / 한국어 / English** 三語自由切換與雙語對照。

## 核心功能

1. **三語自由切換 + 雙語對照**：繁體中文 / 한국어 / English，每位學生可獨立切換自己的畫面語言。
2. **分組即時同步（每組 1–5 人）**：輸入相同的房間代碼（如 `GROUP1`）或點擊邀請連結加入，即時顯示線上名單；關閉分頁自動釋出名額。
3. **介紹人／聽眾視角分離**：
   - 介紹方自由挑選尚未介紹的主題，看得到完整講稿與圖片。
   - 聽眾方只看得到大張插圖，看不到講稿。
   - 按下「介紹完畢，進入提問」後出現 5 個問題，點選任一題，對方螢幕立即跳出該題；按「回答完了」可繼續問下一題，或按「結束這題，換對方介紹」攻守交換。
4. **教師雙視角測試模式**：首頁右上角點擊「🔒 教師雙視角測試模式」並輸入密碼 `7923`，即可在單一畫面左右並排測試台灣組與韓國組的即時同步效果。
5. **14 張專屬主題插圖**：存放在 `public/images/`，圖中無文字，適合跨語交流。

## 部署到 GitHub Pages（自動部署）

1. 在 [Firebase Console](https://console.firebase.google.com/) 建立免費專案，啟用 **Realtime Database**，並將 `firebaseConfig` 貼入 `src/firebaseConfig.ts`。
2. 用 **GitHub Desktop** 推送到 `main` 分支。
3. 在 GitHub 儲存庫的 **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**。
4. 等待約 1–2 分鐘即自動發布上線，永遠不休眠！
