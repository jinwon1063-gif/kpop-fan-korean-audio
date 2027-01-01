/* ════════════════════════════════════════════════════════════════
   Essential 1,000 — K-Word Sticker Cards PWA v1.1.5 (app.js)
   - Vanilla JS, no build step · i18n EN (default) / JA / ES
   - State: localStorage 'ess1k:v1' (progress · favorites · pass demo · last card · speed)
   - Write: Trace (canvas finger tracing) + Type (photo hint → Korean typing)
   ════════════════════════════════════════════════════════════════ */
'use strict';

window.__APP_ERRORS = [];
window.addEventListener('error', (e) => window.__APP_ERRORS.push('error: ' + String(e.message || e.error)));
window.addEventListener('unhandledrejection', (e) => window.__APP_ERRORS.push('rejection: ' + String(e.reason)));

const $ = (id) => document.getElementById(id);
const LS_KEY = 'ess1k:v1';
const QUIZ_LEN = 10;
const SPEEDS = [0.8, 0.9, 1.0, 1.1, 1.2];
const DEFAULT_SPEED = 1.0;
function normSpeed(v) {
  const n = Number(v);
  return SPEEDS.indexOf(n) !== -1 ? n : DEFAULT_SPEED;
}
function fmtSpeed(v) { return normSpeed(v).toFixed(1) + '×'; }

const els = {};

/* ───────────── i18n (EN default · JA · ES) ───────────── */
const LANG_KEY = 'ess1k:lang';
const I18N = {
 "en": {
  "doc.title": "Essential 1,000 — K-Word Sticker Cards",
  "meta.desc": "100 words × 10 seasons — learn 1,000 everyday Korean words with cute sticker cards and SunHi audio.",
  "brand.alt": "Essential 1,000 app icon",
  "brand.sub": "K-Word Sticker Cards",
  "lang.aria": "Choose language",
  "cta.lifetime": "✨ Lifetime Pass",
  "home.aria": "Home",
  "seriesTab.aria": "Choose series",
  "home.seasons": "10 Seasons · 1,000 Words",
  "home.seasonsNote": "All 10 volumes · 100% real photos",
  "banner.title": "Unlock All 10,000 Words · Lifetime Pass",
  "banner.sub": "Essential 1,000 FREE · +$5 per 1,000 words · All 10 packs $29.99 (reg. $50)",
  "home.footnote": "All 1,000 Essential words & 2,000 audio files FREE · No checkout yet (preview build)",
  "study.aria": "Flashcard study",
  "study.back": "Back to Home",
  "study.list": "List",
  "study.fav": "Favorite",
  "study.doneSticker": "✓ Learned",
  "lock.title": "This word is in the Lifetime Pass",
  "lock.subDefault": "Free preview: words 1–10",
  "lock.open": "Unlock with Lifetime Pass ✨",
  "lock.subDynamic": "Free preview up to #{free} · Vol.{vol} word {n}",
  "study.lockedNote": "🔒 Open the Lifetime Pass to see this word's audio and example.",
  "study.word": "🔊 Word",
  "study.example": "💬 Example",
  "study.speedAria": "Playback speed 1.0× · tap for next speed",
  "study.prev": "Previous card",
  "study.next": "Next card",
  "study.done": "Learned ✓",
  "study.doneDone": "Learned ✓ Done",
  "study.doneLocked": "🔒 Lifetime Pass",
  "auto.off": "▶ Auto Play",
  "auto.on": "⏹ Stop Auto",
  "speed.label": "⚡ Speed {rate}",
  "speed.aria": "Playback speed {rate} · tap for next speed",
  "quiz.aria": "Mini quiz",
  "quiz.title": "Mini Quiz 🧩",
  "quiz.desc": "10 questions per round to check the words you learned today — with scores and mistake review!",
  "quiz.type.meaning": "Meaning Match",
  "quiz.type.meaningSub": "See a Korean word and pick its English meaning from 4 choices",
  "quiz.type.listening": "Listening Match",
  "quiz.type.listeningSub": "Listen to SunHi and pick the matching Korean word",
  "quiz.seasonLabel": "Season to study",
  "quiz.start": "Start Quiz",
  "quiz.quit": "Quit quiz",
  "quiz.next": "Next →",
  "quiz.result": "See Results →",
  "quiz.tooFew": "Not enough words to build a quiz",
  "quiz.range.all": "Vol.{vol} · all {pool} words",
  "quiz.range.free": "Vol.{vol} free preview 1–{free} · {pool} words",
  "quiz.last": "Last score · {type} · {score}/{total} ({date})",
  "quiz.noLast": "No quiz record yet — try your first round!",
  "quiz.loadFail": "Couldn't load the quiz data",
  "quiz.label.meaning": "Pick the English meaning",
  "quiz.label.listening": "Listen and choose the right word · Tap 🔊 to replay",
  "quiz.replayAria": "Replay pronunciation",
  "quiz.fb.correct": "Correct! 🎉",
  "quiz.fb.wrong": "Not quite!",
  "quiz.fb.answer": "The answer is {answer}",
  "quiz.msg.perfect": "Perfect! You're a natural",
  "quiz.msg.great": "Great job! Keep that feel",
  "quiz.msg.good": "Good — just a little more!",
  "quiz.msg.try": "No worries — try again!",
  "quiz.result.sub": "{type} · Vol.{vol} {short} · Accuracy {pct}%",
  "quiz.review.title": "Review mistakes ({n})",
  "quiz.review.none": "No mistakes! ✨",
  "quiz.again": "Try Again",
  "quiz.studyWrong": "Study Missed Words",
  "quiz.goStudy": "Go to Study",
  "series.aria": "Series & Lifetime Pass",
  "series.title": "Series & Lifetime Pass ✨",
  "series.desc": "Essential 1,000, K-POP Fan 1,000, and how the one-time Lifetime Pass works.",
  "series.offline": "📥 Save All Offline",
  "series.offlineStatus": "Checking…",
  "series.privacy": "🔒 Privacy Policy",
  "series.view": "View ›",
  "series.version": "📦 Version",
  "series.footnote": "This is a preview build (PWA). No real checkout, billing, or Play Store submission yet.",
  "series.ess.sub": "1,000 everyday Korean words · 10 seasons",
  "series.ess.v1": "Vol.1 words",
  "series.ess.v2": "Vol.2 words",
  "series.ess.learned": "Words learned",
  "series.kpop.sub": "1,000 Korean words for K-POP fans · 10 seasons",
  "series.kpop.desc": "A line for your bias, a line at the concert! 1,000 words learned with fan love.",
  "series.lp.title": "Lifetime Pass",
  "series.lp.sub": "One-time payment · lifetime access · {price} <small>(reg. $50)</small>",
  "series.lp.li1": "All <b>1,000 Essential words</b> · 10 seasons",
  "series.lp.li2": "SunHi word & example <b>2,000 tracks</b>",
  "series.lp.li3": "Per-season <b>PDF + MP3 full bundle</b>",
  "series.lp.li4": "<b>K-POP Fan 1,000</b> all seasons included",
  "series.lp.li5": "Lifetime updates · offline saving",
  "series.lp.btnOn": "Trying Lifetime Pass ✓ · See details",
  "series.lp.btnOff": "See Lifetime Pass details",
  "tabbar.aria": "Main menu",
  "tab.home": "Home",
  "tab.cards": "Cards",
  "tab.quiz": "Quiz",
  "tab.series": "Series",
  "lifetime.title": "Lifetime Pass",
  "lifetime.subOff": "One-time payment · lifetime access",
  "lifetime.subOn": "Pass preview ON · Essential 1,000 is 100% free",
  "lifetime.priceNote": "One-time payment · lifetime access<br><small>Regular $50 · Preview build — no checkout yet</small>",
  "lifetime.freeHead": "Essential 1,000 FREE",
  "lifetime.free1": "<b>All 1,000 words</b> · 10 seasons",
  "lifetime.free2": "SunHi word & example <b>2,000 audio</b>",
  "lifetime.free3": "Mini quiz · audio playback",
  "lifetime.free4": "Favorites · Learned saved",
  "lifetime.passHead": "Lifetime Pass ✨",
  "lifetime.pass1": "<b>All 10,000 words</b> · 10 packs",
  "lifetime.pass2": "<b>K-POP Fan 1,000</b> & more series",
  "lifetime.pass3": "SunHi word & example audio",
  "lifetime.pass4": "Per-pack <b>PDF + MP3 bundles</b>",
  "lifetime.pass5": "Lifetime updates · offline",
  "lifetime.toggleOff": "Preview Lifetime Pass (demo · no payment)",
  "lifetime.toggleOn": "Trying Lifetime Pass ✓ · Turn off preview",
  "lifetime.fineprint": "This is a preview build — no real payment or billing happens. Essential 1,000 is free to study in full.",
  "sheet.close": "Close",
  "coming.noteTentative": "Working title · season in preparation",
  "coming.note": "Season in preparation",
  "coming.pass": "See Lifetime Pass ✨",
  "coming.fineprint": "New seasons roll out one by one after Vol.2 (66–100).",
  "coming.suffix": "{desc} — {total} words are on the way.",
  "coming.descOnly": "{total} words are on the way.",
  "notify.off": "🔔 Notify Me",
  "notify.on": "🔔 Interest Saved",
  "list.title": "Word List",
  "list.sub": "Tap a word to jump to that card",
  "list.upcoming": "Upcoming words ({n}) — Vol.2 66–100",
  "list.coming": " · Coming Soon",
  "pill.on": "💎 Lifetime Pass ✓",
  "pill.off": "✨ Lifetime Pass",
  "toast.lifeOn": "Lifetime Pass preview ON (demo · no payment)",
  "toast.lifeOff": "Lifetime Pass preview OFF",
  "toast.notifyOn": "Interest saved (demo · notifications launch later)",
  "toast.notifyOff": "Interest removed",
  "toast.loadFail": "Couldn't load the word data",
  "toast.freeDone": "Free preview complete ({free} words)! 🎉 Lifetime Pass unlocks from #{next}",
  "toast.lastCard": "You've reached the last card of this season! 🎉",
  "offline.unsupported": "Not supported",
  "offline.savedAll": "Saved ✓ {cached}/{total}",
  "offline.saved": "Saved {cached}/{total}",
  "offline.notSavedFiles": "Not saved · {total} files",
  "offline.savedCount": "Saved {cached}",
  "offline.notSaved": "Not saved",
  "offline.checkFail": "Check failed",
  "offline.unsupportedToast": "This browser doesn't support offline saving",
  "offline.retryToast": "Please try again in a moment",
  "offline.saving": "Saving…",
  "offline.startedToast": "Offline saving started 📥",
  "offline.failToast": "Couldn't start offline saving",
  "offline.progress": "Saving… {pct}% ({done}/{total})",
  "offline.doneToast": "Offline save complete! {total} files 📥",
  "hero.kicker": "One word a day 🍰",
  "hero.learned": "{done} / {avail} learned · Next: #{next}",
  "hero.continue": "Continue →",
  "hero.start": "Start Learning →",
  "hero.freeDone": "Free preview complete ({free} words)! · Lifetime Pass unlocks from #{next}",
  "hero.unlockPass": "Unlock with Lifetime Pass ✨",
  "hero.allDone": "{avail} / {avail} complete! Let's review",
  "hero.review": "Review from the Start →",
  "card.free": "FREE",
  "card.coming": "Coming Soon",
  "card.metaComing": "Opening soon",
  "kpop.sub": "A line for your bias, a line at the concert!<br>Learn 1,000 Korean words with fan love · 10 seasons",
  "kpop.heading": "10 Seasons Coming Soon",
  "kpop.headingNote": "Skeleton preview",
  "kpop.footnote": "The K-POP Fan 1,000 season lineup is a working plan and may change before release.",
  "kdesc.kvol1": "Fandom greetings & names",
  "kdesc.kvol2": "Concerts & live shows",
  "kdesc.kvol3": "Bias & idol words",
  "kdesc.kvol4": "Fan chants & cheering",
  "kdesc.kvol5": "Merch & goods",
  "kdesc.kvol6": "Variety shows & content",
  "kdesc.kvol7": "SNS & comments",
  "kdesc.kvol8": "Debuts & comebacks",
  "kdesc.kvol9": "Music shows & charts",
  "kdesc.kvol10": "Fan meetings & travel",
  "write.btn": "✍️ Write",
  "write.aria": "Write practice",
  "write.title": "Write Practice",
  "write.sub": "Trace it with your finger, then type it from memory",
  "write.modeAria": "Choose practice mode",
  "write.mode.trace": "Trace",
  "write.mode.type": "Type",
  "write.traceHint": "Trace the faint word with your finger",
  "write.canvasAria": "Trace canvas — draw the word with your finger",
  "write.undo": "↶ Undo",
  "write.clear": "🗑 Clear",
  "write.audio": "🔊 Audio",
  "write.audioAria": "Play the word audio",
  "write.typeHint": "Look at the photo and type the Korean word",
  "write.ph": "Type the Korean word",
  "write.inputAria": "Type the Korean word",
  "write.check": "Check",
  "write.reveal": "Reveal",
  "write.answer": "Answer: {answer}",
  "write.correct": "Correct! 🎉",
  "write.tryAgain": "Try again!",
  "write.tryHint": "Check the spelling — tap 🔊 to listen again",
  "write.empty": "Type the Korean word first",
  "write.prevAria": "Previous word",
  "write.nextAria": "Next word",
  "write.next": "Next word →",
  "write.counter": "{i} / {n}",
  "season.vol1.title": "K-Food & Cafe 100",
  "season.vol1.short": "K-Food & Cafe",
  "season.vol2.title": "Daily Life & Home 100",
  "season.vol2.short": "Daily Life & Home",
  "season.vol3.title": "Shopping & Money 100",
  "season.vol3.short": "Shopping & Money",
  "season.vol4.title": "Transport & Directions 100",
  "season.vol4.short": "Transport & Directions",
  "season.vol5.title": "Travel & Places 100",
  "season.vol5.short": "Travel & Places",
  "season.vol6.title": "Health & Body 100",
  "season.vol6.short": "Health & Body",
  "season.vol7.title": "Work & Office 100",
  "season.vol7.short": "Work & Office",
  "season.vol8.title": "Feelings & People 100",
  "season.vol8.short": "Feelings & People",
  "season.vol9.title": "K-Culture & Media 100",
  "season.vol9.short": "K-Culture & Media",
  "season.vol10.title": "Nature & Seasons 100",
  "season.vol10.short": "Nature & Seasons",
  "season.kvol1.title": "Fandom & Greetings 100",
  "season.kvol1.short": "Fandom & Greetings",
  "season.kvol2.title": "Concert & Live 100",
  "season.kvol2.short": "Concert & Live",
  "season.kvol3.title": "Bias & Idol 100",
  "season.kvol3.short": "Bias & Idol",
  "season.kvol4.title": "Fan Chant & Cheer 100",
  "season.kvol4.short": "Fan Chant & Cheer",
  "season.kvol5.title": "Merch & Goods 100",
  "season.kvol5.short": "Merch & Goods",
  "season.kvol6.title": "Variety & Content 100",
  "season.kvol6.short": "Variety & Content",
  "season.kvol7.title": "SNS & Comments 100",
  "season.kvol7.short": "SNS & Comments",
  "season.kvol8.title": "Debut & Comeback 100",
  "season.kvol8.short": "Debut & Comeback",
  "season.kvol9.title": "Music Show & Charts 100",
  "season.kvol9.short": "Music Show & Charts",
  "season.kvol10.title": "Fan Meeting & Travel 100",
  "season.kvol10.short": "Fan Meeting & Travel",
  "badge.live": "LIVE",
  "badge.coming": "COMING SOON"
 },
 "ja": {
  "doc.title": "Essential 1,000 — K-ワード ステッカーカード",
  "meta.desc": "100単語×10シーズン。毎日使う韓国語1,000単語を、かわいいステッカーカードとSunHiの音声で学ぶアプリ。",
  "brand.alt": "Essential 1,000 アプリアイコン",
  "brand.sub": "K-ワード ステッカーカード",
  "lang.aria": "言語を選ぶ",
  "cta.lifetime": "✨ 生涯版",
  "home.aria": "ホーム",
  "seriesTab.aria": "シリーズを選ぶ",
  "home.seasons": "10シーズン · 1,000単語",
  "home.seasonsNote": "全10巻・実写100%収録",
  "banner.title": "10,000単語すべて解放 · 生涯版",
  "banner.sub": "Essential 1,000 無料 · 1,000単語ごとに +$5 · 全10パック $29.99（通常 $50）",
  "home.footnote": "Essential 1,000の全1,000単語・音声2,000本が無料 · 決済はまだありません（プレビュー版）",
  "study.aria": "フラッシュカード学習",
  "study.back": "ホームへ",
  "study.list": "リスト",
  "study.fav": "お気に入り",
  "study.doneSticker": "✓ 覚えた",
  "lock.title": "この単語は生涯版に含まれます",
  "lock.subDefault": "無料お試しは1〜10番まで",
  "lock.open": "生涯版で開く ✨",
  "lock.subDynamic": "無料お試しは{free}番まで · Vol.{vol} {n}番の単語",
  "study.lockedNote": "🔒 生涯版を開くと、この単語の発音と例文が見られます。",
  "study.word": "🔊 単語",
  "study.example": "💬 例文",
  "study.speedAria": "再生速度 1.0× · タップで次の速度へ",
  "study.prev": "前のカード",
  "study.next": "次のカード",
  "study.done": "覚えた ✓",
  "study.doneDone": "覚えた ✓ 完了",
  "study.doneLocked": "🔒 生涯版の単語",
  "auto.off": "▶ 自動連続再生",
  "auto.on": "⏹ 自動再生停止",
  "speed.label": "⚡ 速度 {rate}",
  "speed.aria": "再生速度 {rate} · タップで次の速度へ",
  "quiz.aria": "ミニクイズ",
  "quiz.title": "ミニクイズ 🧩",
  "quiz.desc": "1ラウンド10問で今日覚えた単語をチェック。得点と間違いの復習もできます！",
  "quiz.type.meaning": "意味当て",
  "quiz.type.meaningSub": "韓国語の単語を見て、英語の意味を4つから選ぶ",
  "quiz.type.listening": "音声を聞いて当てる",
  "quiz.type.listeningSub": "SunHiの発音を聞いて、合う韓国語の単語を選ぶ",
  "quiz.seasonLabel": "学習するシーズン",
  "quiz.start": "クイズを始める",
  "quiz.quit": "クイズをやめる",
  "quiz.next": "次の問題 →",
  "quiz.result": "結果を見る →",
  "quiz.tooFew": "出題できる単語が足りません",
  "quiz.range.all": "Vol.{vol} · 全{pool}語から出題",
  "quiz.range.free": "Vol.{vol} 無料お試し 1〜{free} · {pool}語から出題",
  "quiz.last": "前回 · {type} · {score}/{total}点 ({date})",
  "quiz.noLast": "まだクイズ記録がありません — 最初のラウンドに挑戦してみよう！",
  "quiz.loadFail": "クイズデータを読み込めませんでした",
  "quiz.label.meaning": "英語の意味を選んでください",
  "quiz.label.listening": "音声を聞いて正しい単語を選んでください · 🔊 タップで再生",
  "quiz.replayAria": "発音を聞き直す",
  "quiz.fb.correct": "正解！🎉",
  "quiz.fb.wrong": "おしい！",
  "quiz.fb.answer": "正解は {answer} です",
  "quiz.msg.perfect": "完璧！センスばつぐん",
  "quiz.msg.great": "よくできました！この調子で",
  "quiz.msg.good": "いい調子、あと少し！",
  "quiz.msg.try": "大丈夫、もう一度挑戦！",
  "quiz.result.sub": "{type} · Vol.{vol} {short} · 正答率 {pct}%",
  "quiz.review.title": "間違い復習（{n}）",
  "quiz.review.none": "間違いなし！✨",
  "quiz.again": "もう一度",
  "quiz.studyWrong": "間違えた単語を勉強",
  "quiz.goStudy": "勉強へ進む",
  "series.aria": "シリーズと生涯版",
  "series.title": "シリーズ & 生涯版 ✨",
  "series.desc": "Essential 1,000とK-POP Fan 1,000、そして1回払いの生涯版のご案内です。",
  "series.offline": "📥 オフラインに全部保存",
  "series.offlineStatus": "確認中…",
  "series.privacy": "🔒 プライバシーポリシー",
  "series.view": "見る ›",
  "series.version": "📦 バージョン",
  "series.footnote": "このアプリはリリース準備用のプレビュー版（PWA）です。実際の決済・課金・Playストア提出はまだ含まれていません。",
  "series.ess.sub": "毎日使う韓国語1,000単語 · 10シーズン",
  "series.ess.v1": "Vol.1 収録",
  "series.ess.v2": "Vol.2 収録",
  "series.ess.learned": "覚えた単語",
  "series.kpop.sub": "K-POPファンのための韓国語1,000単語 · 10シーズン",
  "series.kpop.desc": "推しにひとこと、コンサートでひとこと！ファンの気持ちで学ぶ1,000単語。",
  "series.lp.title": "生涯版",
  "series.lp.sub": "1回払い · ずっと使える · {price} <small>（通常 $50）</small>",
  "series.lp.li1": "Vol.1〜10 <b>全1,000単語</b> · 10シーズン",
  "series.lp.li2": "ネイティブSunHiの単語・例文 <b>2,000トラック</b>",
  "series.lp.li3": "シーズン別 <b>PDF + MP3 フルバンドル</b>",
  "series.lp.li4": "<b>K-POP Fan 1,000</b> 全シーズン込み",
  "series.lp.li5": "生涯アップデート · オフライン保存",
  "series.lp.btnOn": "生涯版お試し中 ✓ · 詳細を見る",
  "series.lp.btnOff": "生涯版の詳細を見る",
  "tabbar.aria": "メインメニュー",
  "tab.home": "ホーム",
  "tab.cards": "カード",
  "tab.quiz": "クイズ",
  "tab.series": "シリーズ",
  "lifetime.title": "生涯版",
  "lifetime.subOff": "1回払い · ずっと使える",
  "lifetime.subOn": "お試し中 · Essential 1,000は全部無料",
  "lifetime.priceNote": "1回払い · ずっと使える<br><small>通常 $50 · プレビュー版 — 決済はまだありません</small>",
  "lifetime.freeHead": "Essential 1,000 無料",
  "lifetime.free1": "<b>全1,000単語</b> · 10シーズン",
  "lifetime.free2": "SunHiの単語・例文 <b>音声2,000本</b>",
  "lifetime.free3": "ミニクイズ · 発音再生",
  "lifetime.free4": "お気に入り・覚えた保存",
  "lifetime.passHead": "生涯版 ✨",
  "lifetime.pass1": "<b>全10,000単語</b> · 10パック",
  "lifetime.pass2": "<b>K-POP Fan 1,000</b> ほかシリーズ",
  "lifetime.pass3": "SunHiの単語・例文音声",
  "lifetime.pass4": "パック別 <b>PDF + MP3 バンドル</b>",
  "lifetime.pass5": "生涯アップデート · オフライン",
  "lifetime.toggleOff": "生涯版を試す（デモ · 決済なし）",
  "lifetime.toggleOn": "生涯版お試し中 ✓ · お試しをやめる",
  "lifetime.fineprint": "今はプレビュー版です。実際の決済・課金は行われず、Essential 1,000は全単語無料で勉強できます。",
  "sheet.close": "閉じる",
  "coming.noteTentative": "企画案（仮）· 準備中のシーズンです",
  "coming.note": "準備中のシーズンです",
  "coming.pass": "生涯版を見る ✨",
  "coming.fineprint": "新しいシーズンはVol.2（66〜100）のあとに順次公開されます。",
  "coming.suffix": "{desc} — {total}語を順次準備中です。",
  "coming.descOnly": "{total}語を準備中です。",
  "notify.off": "🔔 リリース通知を受け取る",
  "notify.on": "🔔 興味あり 登録済み",
  "list.title": "単語リスト",
  "list.sub": "タップするとそのカードへ移動します",
  "list.upcoming": "準備中の単語（{n}）— Vol.2 66〜100",
  "list.coming": " · 準備中",
  "pill.on": "💎 生涯版 ✓",
  "pill.off": "✨ 生涯版",
  "toast.lifeOn": "生涯版お試しON（デモ · 決済なし）",
  "toast.lifeOff": "生涯版お試しOFF",
  "toast.notifyOn": "興味ありを保存しました（デモ · 通知はリリース後）",
  "toast.notifyOff": "興味ありを取り消しました",
  "toast.loadFail": "単語データを読み込めませんでした",
  "toast.freeDone": "無料お試し{free}語を完了！🎉 生涯版で{next}番から開きます",
  "toast.lastCard": "このシーズンの最後のカードまで来ました！🎉",
  "offline.unsupported": "非対応",
  "offline.savedAll": "保存済み ✓ {cached}/{total}",
  "offline.saved": "保存 {cached}/{total}",
  "offline.notSavedFiles": "未保存 · {total}ファイル",
  "offline.savedCount": "保存 {cached}",
  "offline.notSaved": "未保存",
  "offline.checkFail": "確認失敗",
  "offline.unsupportedToast": "このブラウザはオフライン保存に対応していません",
  "offline.retryToast": "少し時間をおいて再度お試しください",
  "offline.saving": "保存中…",
  "offline.startedToast": "オフライン保存を開始しました 📥",
  "offline.failToast": "オフライン保存を開始できませんでした",
  "offline.progress": "保存中… {pct}% ({done}/{total})",
  "offline.doneToast": "オフライン保存完了！{total}ファイル 📥",
  "hero.kicker": "今日も一単語 🍰",
  "hero.learned": "{done} / {avail} 覚えた · 次は{next}番",
  "hero.continue": "続きを勉強する →",
  "hero.start": "勉強をはじめる →",
  "hero.freeDone": "無料お試し{free}語を完了！· 生涯版で{next}番から",
  "hero.unlockPass": "生涯版で開く ✨",
  "hero.allDone": "{avail} / {avail} 完了！復習しよう",
  "hero.review": "最初から復習する →",
  "card.free": "無料",
  "card.coming": "準備中",
  "card.metaComing": "公開予定",
  "kpop.sub": "推しにひとこと、コンサートでひとこと！<br>ファンの気持ちで学ぶ韓国語1,000単語 · 10シーズン",
  "kpop.heading": "準備中の10シーズン",
  "kpop.headingNote": "スケルトンプレビュー",
  "kpop.footnote": "K-POP Fan 1,000のシーズン構成は企画案（仮）で、リリース前に変わる場合があります。",
  "kdesc.kvol1": "ファンダムのあいさつ・呼び方",
  "kdesc.kvol2": "コンサート・ライブ",
  "kdesc.kvol3": "推し・アイドル",
  "kdesc.kvol4": "ファンチャント・応援",
  "kdesc.kvol5": "グッズ・物販",
  "kdesc.kvol6": "バラエティ・コンテンツ",
  "kdesc.kvol7": "SNS・コメント",
  "kdesc.kvol8": "デビュー・カムバック",
  "kdesc.kvol9": "音楽番組・チャート",
  "kdesc.kvol10": "ファンミーティング・旅行",
  "write.btn": "✍️ 書く",
  "write.aria": "書き取り練習",
  "write.title": "書き取り練習",
  "write.sub": "指でなぞって書いて、それから見ないで入力してみよう",
  "write.modeAria": "練習モードを選ぶ",
  "write.mode.trace": "なぞり書き",
  "write.mode.type": "入力",
  "write.traceHint": "うすい文字を指でなぞって書いてね",
  "write.canvasAria": "なぞり書きキャンバス — 指で単語を書く",
  "write.undo": "↶ もどす",
  "write.clear": "🗑 全部消す",
  "write.audio": "🔊 音声",
  "write.audioAria": "単語の音声を再生",
  "write.typeHint": "写真を見て韓国語の単語を入力してね",
  "write.ph": "韓国語の単語を入力",
  "write.inputAria": "韓国語の単語を入力",
  "write.check": "チェック",
  "write.reveal": "答えを見る",
  "write.answer": "答え：{answer}",
  "write.correct": "正解！🎉",
  "write.tryAgain": "もう一度！",
  "write.tryHint": "つづりを確かめて、🔊 でもう一度聞いてみて",
  "write.empty": "先に韓国語の単語を入力してね",
  "write.prevAria": "前の単語",
  "write.nextAria": "次の単語",
  "write.next": "次の単語 →",
  "write.counter": "{i} / {n}",
  "season.vol1.title": "Kフード＆カフェ 100",
  "season.vol1.short": "Kフード＆カフェ",
  "season.vol2.title": "暮らし＆ホーム 100",
  "season.vol2.short": "暮らし＆ホーム",
  "season.vol3.title": "ショッピング＆お金 100",
  "season.vol3.short": "ショッピング＆お金",
  "season.vol4.title": "交通＆道案内 100",
  "season.vol4.short": "交通＆道案内",
  "season.vol5.title": "旅行＆スポット 100",
  "season.vol5.short": "旅行＆スポット",
  "season.vol6.title": "健康＆体 100",
  "season.vol6.short": "健康＆体",
  "season.vol7.title": "仕事＆オフィス 100",
  "season.vol7.short": "仕事＆オフィス",
  "season.vol8.title": "気持ち＆人 100",
  "season.vol8.short": "気持ち＆人",
  "season.vol9.title": "Kカルチャー＆メディア 100",
  "season.vol9.short": "Kカルチャー＆メディア",
  "season.vol10.title": "自然＆季節 100",
  "season.vol10.short": "自然＆季節",
  "season.kvol1.title": "ファンダム＆あいさつ 100",
  "season.kvol1.short": "ファンダム＆あいさつ",
  "season.kvol2.title": "コンサート＆ライブ 100",
  "season.kvol2.short": "コンサート＆ライブ",
  "season.kvol3.title": "推し＆アイドル 100",
  "season.kvol3.short": "推し＆アイドル",
  "season.kvol4.title": "ファンチャント＆応援 100",
  "season.kvol4.short": "ファンチャント＆応援",
  "season.kvol5.title": "グッズ＆ポカ 100",
  "season.kvol5.short": "グッズ＆ポカ",
  "season.kvol6.title": "バラエティ＆コンテンツ 100",
  "season.kvol6.short": "バラエティ＆コンテンツ",
  "season.kvol7.title": "SNS＆コメント 100",
  "season.kvol7.short": "SNS＆コメント",
  "season.kvol8.title": "デビュー＆カムバック 100",
  "season.kvol8.short": "デビュー＆カムバック",
  "season.kvol9.title": "音楽番組＆チャート 100",
  "season.kvol9.short": "音楽番組＆チャート",
  "season.kvol10.title": "ファンミーティング＆遠征 100",
  "season.kvol10.short": "ファンミーティング＆遠征",
  "badge.live": "公開中",
  "badge.coming": "近日公開"
 },
 "es": {
  "doc.title": "Essential 1,000 — Tarjetas de palabras K",
  "meta.desc": "100 palabras × 10 temporadas: aprende 1.000 palabras de coreano de cada día con tarjetas adhesivas y audio de SunHi.",
  "brand.alt": "Icono de la app Essential 1,000",
  "brand.sub": "Tarjetas de palabras K",
  "lang.aria": "Elegir idioma",
  "cta.lifetime": "✨ Pase de por vida",
  "home.aria": "Inicio",
  "seriesTab.aria": "Elegir serie",
  "home.seasons": "10 temporadas · 1.000 palabras",
  "home.seasonsNote": "10 volúmenes · 100 % fotos reales",
  "banner.title": "Desbloquea las 10.000 palabras · Pase de por vida",
  "banner.sub": "Essential 1.000 GRATIS · +$5 por cada 1.000 palabras · Los 10 paquetes $29.99 (antes $50)",
  "home.footnote": "Las 1.000 palabras Essential y 2.000 audios GRATIS · Aún sin pagos (versión de vista previa)",
  "study.aria": "Estudio con tarjetas",
  "study.back": "Volver al inicio",
  "study.list": "Lista",
  "study.fav": "Favorito",
  "study.doneSticker": "✓ Aprendida",
  "lock.title": "Esta palabra está en el Pase de por vida",
  "lock.subDefault": "Vista gratis: palabras 1–10",
  "lock.open": "Abrir con el Pase de por vida ✨",
  "lock.subDynamic": "Vista gratis hasta el n.º {free} · palabra {n} del Vol.{vol}",
  "study.lockedNote": "🔒 Abre el Pase de por vida para ver el audio y el ejemplo de esta palabra.",
  "study.word": "🔊 Palabra",
  "study.example": "💬 Ejemplo",
  "study.speedAria": "Velocidad 1.0× · toca para la siguiente velocidad",
  "study.prev": "Tarjeta anterior",
  "study.next": "Tarjeta siguiente",
  "study.done": "Aprendida ✓",
  "study.doneDone": "Aprendida ✓ Hecha",
  "study.doneLocked": "🔒 Pase de por vida",
  "auto.off": "▶ Reproducción automática",
  "auto.on": "⏹ Detener auto",
  "speed.label": "⚡ Velocidad {rate}",
  "speed.aria": "Velocidad {rate} · toca para la siguiente velocidad",
  "quiz.aria": "Mini quiz",
  "quiz.title": "Mini quiz 🧩",
  "quiz.desc": "10 preguntas por ronda para repasar las palabras de hoy, ¡con puntaje y repaso de errores!",
  "quiz.type.meaning": "Adivinar el significado",
  "quiz.type.meaningSub": "Ve una palabra en coreano y elige su significado en inglés entre 4 opciones",
  "quiz.type.listening": "Escuchar y adivinar",
  "quiz.type.listeningSub": "Escucha la voz de SunHi y elige la palabra coreana correcta",
  "quiz.seasonLabel": "Temporada para estudiar",
  "quiz.start": "Empezar el quiz",
  "quiz.quit": "Salir del quiz",
  "quiz.next": "Siguiente →",
  "quiz.result": "Ver resultados →",
  "quiz.tooFew": "No hay suficientes palabras para el quiz",
  "quiz.range.all": "Vol.{vol} · las {pool} palabras",
  "quiz.range.free": "Vol.{vol} vista gratis 1–{free} · {pool} palabras",
  "quiz.last": "Último resultado · {type} · {score}/{total} ({date})",
  "quiz.noLast": "Aún no hay resultados — ¡prueba tu primera ronda!",
  "quiz.loadFail": "No se pudieron cargar los datos del quiz",
  "quiz.label.meaning": "Elige el significado en inglés",
  "quiz.label.listening": "Escucha y elige la palabra correcta · Toca 🔊 para repetir",
  "quiz.replayAria": "Reproducir pronunciación",
  "quiz.fb.correct": "¡Correcto! 🎉",
  "quiz.fb.wrong": "¡Casi!",
  "quiz.fb.answer": "La respuesta es {answer}",
  "quiz.msg.perfect": "¡Perfecto! Eres un genio",
  "quiz.msg.great": "¡Buen trabajo! Sigue así",
  "quiz.msg.good": "¡Bien, un poco más!",
  "quiz.msg.try": "No pasa nada: ¡inténtalo otra vez!",
  "quiz.result.sub": "{type} · Vol.{vol} {short} · Aciertos {pct} %",
  "quiz.review.title": "Repasar errores ({n})",
  "quiz.review.none": "¡Sin errores! ✨",
  "quiz.again": "Intentar de nuevo",
  "quiz.studyWrong": "Estudiar las palabras falladas",
  "quiz.goStudy": "Ir a estudiar",
  "series.aria": "Series y Pase de por vida",
  "series.title": "Series y Pase de por vida ✨",
  "series.desc": "Essential 1,000, K-POP Fan 1,000 y cómo funciona el Pase de por vida de un solo pago.",
  "series.offline": "📥 Guardar todo sin conexión",
  "series.offlineStatus": "Comprobando…",
  "series.privacy": "🔒 Política de privacidad",
  "series.view": "Ver ›",
  "series.version": "📦 Versión",
  "series.footnote": "Esta es una versión de vista previa (PWA). Aún no hay pagos reales, cobros ni envío a Play Store.",
  "series.ess.sub": "1.000 palabras de coreano diario · 10 temporadas",
  "series.ess.v1": "Palabras Vol.1",
  "series.ess.v2": "Palabras Vol.2",
  "series.ess.learned": "Palabras aprendidas",
  "series.kpop.sub": "1.000 palabras de coreano para fans de K-POP · 10 temporadas",
  "series.kpop.desc": "¡Una frase para tu bias y otra en el concierto! 1.000 palabras con amor de fan.",
  "series.lp.title": "Pase de por vida",
  "series.lp.sub": "Un solo pago · acceso de por vida · {price} <small>(antes $50)</small>",
  "series.lp.li1": "Vol.1~10 <b>las 1.000 palabras</b> · 10 temporadas",
  "series.lp.li2": "Palabras y ejemplos de SunHi <b>2.000 pistas</b>",
  "series.lp.li3": "<b>Paquete PDF + MP3</b> por temporada",
  "series.lp.li4": "<b>K-POP Fan 1,000</b> todas las temporadas",
  "series.lp.li5": "Actualizaciones de por vida · sin conexión",
  "series.lp.btnOn": "Probando el Pase ✓ · Ver detalles",
  "series.lp.btnOff": "Ver detalles del Pase de por vida",
  "tabbar.aria": "Menú principal",
  "tab.home": "Inicio",
  "tab.cards": "Tarjetas",
  "tab.quiz": "Quiz",
  "tab.series": "Series",
  "lifetime.title": "Pase de por vida",
  "lifetime.subOff": "Un solo pago · acceso de por vida",
  "lifetime.subOn": "Prueba activa · Essential 1.000 es 100 % gratis",
  "lifetime.priceNote": "Un solo pago · acceso de por vida<br><small>Antes $50 · Vista previa — aún sin pagos</small>",
  "lifetime.freeHead": "Essential 1.000 GRATIS",
  "lifetime.free1": "<b>Las 1.000 palabras</b> · 10 temporadas",
  "lifetime.free2": "Palabras y ejemplos de SunHi <b>2.000 audios</b>",
  "lifetime.free3": "Mini quiz · reproducción de audio",
  "lifetime.free4": "Favoritos · Aprendidas guardadas",
  "lifetime.passHead": "Pase de por vida ✨",
  "lifetime.pass1": "<b>Las 10.000 palabras</b> · 10 paquetes",
  "lifetime.pass2": "<b>K-POP Fan 1.000</b> y más series",
  "lifetime.pass3": "Audio de palabras y ejemplos de SunHi",
  "lifetime.pass4": "<b>Paquetes PDF + MP3</b> por pack",
  "lifetime.pass5": "Actualizaciones de por vida · sin conexión",
  "lifetime.toggleOff": "Probar el Pase de por vida (demo · sin pago)",
  "lifetime.toggleOn": "Probando el Pase ✓ · Desactivar prueba",
  "lifetime.fineprint": "Es una versión de vista previa: no se realiza ningún pago real. Essential 1.000 se puede estudiar completo gratis.",
  "sheet.close": "Cerrar",
  "coming.noteTentative": "Borrador · temporada en preparación",
  "coming.note": "Temporada en preparación",
  "coming.pass": "Ver el Pase de por vida ✨",
  "coming.fineprint": "Las nuevas temporadas salen una a una después del Vol.2 (66–100).",
  "coming.suffix": "{desc} — {total} palabras en preparación.",
  "coming.descOnly": "{total} palabras en preparación.",
  "notify.off": "🔔 Avísame",
  "notify.on": "🔔 Interés guardado",
  "list.title": "Lista de palabras",
  "list.sub": "Toca una palabra para ir a su tarjeta",
  "list.upcoming": "Palabras próximas ({n}) — Vol.2 66–100",
  "list.coming": " · Próximamente",
  "pill.on": "💎 Pase ✓",
  "pill.off": "✨ Pase de por vida",
  "toast.lifeOn": "Prueba del Pase de por vida ON (demo · sin pago)",
  "toast.lifeOff": "Prueba del Pase de por vida OFF",
  "toast.notifyOn": "Interés guardado (demo · los avisos salen al lanzar)",
  "toast.notifyOff": "Interés eliminado",
  "toast.loadFail": "No se pudieron cargar las palabras",
  "toast.freeDone": "¡Vista gratis completa ({free} palabras)! 🎉 El Pase de por vida abre desde el n.º {next}",
  "toast.lastCard": "¡Llegaste a la última tarjeta de esta temporada! 🎉",
  "offline.unsupported": "No compatible",
  "offline.savedAll": "Guardado ✓ {cached}/{total}",
  "offline.saved": "Guardado {cached}/{total}",
  "offline.notSavedFiles": "Sin guardar · {total} archivos",
  "offline.savedCount": "Guardados {cached}",
  "offline.notSaved": "Sin guardar",
  "offline.checkFail": "Error al comprobar",
  "offline.unsupportedToast": "Este navegador no permite guardar sin conexión",
  "offline.retryToast": "Inténtalo de nuevo en un momento",
  "offline.saving": "Guardando…",
  "offline.startedToast": "Guardado sin conexión iniciado 📥",
  "offline.failToast": "No se pudo iniciar el guardado sin conexión",
  "offline.progress": "Guardando… {pct}% ({done}/{total})",
  "offline.doneToast": "¡Guardado sin conexión completo! {total} archivos 📥",
  "hero.kicker": "Una palabra al día 🍰",
  "hero.learned": "{done} / {avail} aprendidas · Siguiente: n.º {next}",
  "hero.continue": "Seguir estudiando →",
  "hero.start": "Empezar a estudiar →",
  "hero.freeDone": "¡Vista gratis completa ({free} palabras)! · El Pase de por vida abre desde el n.º {next}",
  "hero.unlockPass": "Abrir con el Pase de por vida ✨",
  "hero.allDone": "¡{avail} / {avail} completadas! Vamos a repasar",
  "hero.review": "Repasar desde el principio →",
  "card.free": "GRATIS",
  "card.coming": "Próximamente",
  "card.metaComing": "Muy pronto",
  "kpop.sub": "Una frase para tu bias, otra en el concierto.<br>1.000 palabras de coreano con amor de fan · 10 temporadas",
  "kpop.heading": "10 temporadas en preparación",
  "kpop.headingNote": "Vista previa",
  "kpop.footnote": "La lista de temporadas de K-POP Fan 1.000 es un borrador y puede cambiar antes del lanzamiento.",
  "kdesc.kvol1": "Saludos y nombres del fandom",
  "kdesc.kvol2": "Conciertos y directos",
  "kdesc.kvol3": "Bias e ídolos",
  "kdesc.kvol4": "Cánticos y ánimos",
  "kdesc.kvol5": "Merch y productos",
  "kdesc.kvol6": "Variedades y contenido",
  "kdesc.kvol7": "RRSS y comentarios",
  "kdesc.kvol8": "Debuts y comebacks",
  "kdesc.kvol9": "Programas musicales y listas",
  "kdesc.kvol10": "Fan meetings y viajes",
  "write.btn": "✍️ Escribir",
  "write.aria": "Práctica de escritura",
  "write.title": "Práctica de escritura",
  "write.sub": "Repasa la palabra con el dedo y luego escríbela de memoria",
  "write.modeAria": "Elegir modo de práctica",
  "write.mode.trace": "Calcar",
  "write.mode.type": "Escribir",
  "write.traceHint": "Repasa la palabra tenue con el dedo",
  "write.canvasAria": "Lienzo de calco — dibuja la palabra con el dedo",
  "write.undo": "↶ Deshacer",
  "write.clear": "🗑 Borrar",
  "write.audio": "🔊 Audio",
  "write.audioAria": "Reproducir el audio de la palabra",
  "write.typeHint": "Mira la foto y escribe la palabra en coreano",
  "write.ph": "Escribe la palabra en coreano",
  "write.inputAria": "Escribe la palabra en coreano",
  "write.check": "Comprobar",
  "write.reveal": "Mostrar respuesta",
  "write.answer": "Respuesta: {answer}",
  "write.correct": "¡Correcto! 🎉",
  "write.tryAgain": "¡Inténtalo de nuevo!",
  "write.tryHint": "Revisa la ortografía y toca 🔊 para escuchar otra vez",
  "write.empty": "Escribe primero la palabra en coreano",
  "write.prevAria": "Palabra anterior",
  "write.nextAria": "Palabra siguiente",
  "write.next": "Siguiente palabra →",
  "write.counter": "{i} / {n}",
  "season.vol1.title": "Comida K y Café 100",
  "season.vol1.short": "Comida K y Café",
  "season.vol2.title": "Vida diaria y hogar 100",
  "season.vol2.short": "Vida diaria y hogar",
  "season.vol3.title": "Compras y dinero 100",
  "season.vol3.short": "Compras y dinero",
  "season.vol4.title": "Transporte y direcciones 100",
  "season.vol4.short": "Transporte y direcciones",
  "season.vol5.title": "Viajes y lugares 100",
  "season.vol5.short": "Viajes y lugares",
  "season.vol6.title": "Salud y cuerpo 100",
  "season.vol6.short": "Salud y cuerpo",
  "season.vol7.title": "Trabajo y oficina 100",
  "season.vol7.short": "Trabajo y oficina",
  "season.vol8.title": "Emociones y personas 100",
  "season.vol8.short": "Emociones y personas",
  "season.vol9.title": "Cultura K y medios 100",
  "season.vol9.short": "Cultura K y medios",
  "season.vol10.title": "Naturaleza y estaciones 100",
  "season.vol10.short": "Naturaleza y estaciones",
  "season.kvol1.title": "Fandom y saludos 100",
  "season.kvol1.short": "Fandom y saludos",
  "season.kvol2.title": "Conciertos y directos 100",
  "season.kvol2.short": "Conciertos y directos",
  "season.kvol3.title": "Bias e ídolos 100",
  "season.kvol3.short": "Bias e ídolos",
  "season.kvol4.title": "Cánticos y ánimos de fan 100",
  "season.kvol4.short": "Cánticos y ánimos de fan",
  "season.kvol5.title": "Merch y productos 100",
  "season.kvol5.short": "Merch y productos",
  "season.kvol6.title": "Variedades y contenido 100",
  "season.kvol6.short": "Variedades y contenido",
  "season.kvol7.title": "Redes y comentarios 100",
  "season.kvol7.short": "Redes y comentarios",
  "season.kvol8.title": "Debut y comeback 100",
  "season.kvol8.short": "Debut y comeback",
  "season.kvol9.title": "Programas musicales y listas 100",
  "season.kvol9.short": "Programas musicales y listas",
  "season.kvol10.title": "Fan meetings y viajes 100",
  "season.kvol10.short": "Fan meetings y viajes",
  "badge.live": "EN VIVO",
  "badge.coming": "PRÓXIMAMENTE"
 }
};

function readStoredLang() {
  try {
    const v = localStorage.getItem(LANG_KEY);
    if (v && I18N[v]) return v;
  } catch (e) { /* ignore */ }
  return 'en';
}
let lang = readStoredLang();
function t(key, vars) {
  const d = I18N[lang] || I18N.en;
  let s = Object.prototype.hasOwnProperty.call(d, key) ? d[key]
    : (Object.prototype.hasOwnProperty.call(I18N.en, key) ? I18N.en[key] : key);
  if (vars) {
    s = s.replace(/\{(\w+)\}/g, (m, k) => (Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m));
  }
  return s;
}
function kdesc(id, fallback) {
  const key = 'kdesc.' + id;
  const d = I18N[lang] || I18N.en;
  if (Object.prototype.hasOwnProperty.call(d, key)) return d[key];
  if (Object.prototype.hasOwnProperty.call(I18N.en, key)) return I18N.en[key];
  return fallback || '';
}
function seasonTitle(se) {
  const key = 'season.' + se.id + '.title';
  const d = I18N[lang] || I18N.en;
  if (Object.prototype.hasOwnProperty.call(d, key)) return d[key];
  return se.title || '';
}
function seasonShort(se) {
  const key = 'season.' + se.id + '.short';
  const d = I18N[lang] || I18N.en;
  if (Object.prototype.hasOwnProperty.call(d, key)) return d[key];
  return se.short || '';
}

function applyLang(next) {
  lang = I18N[next] ? next : 'en';
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* ignore */ }
  document.documentElement.lang = lang;
  document.title = t('doc.title');
  const md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute('content', t('meta.desc'));
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.innerHTML = t(el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
  document.querySelectorAll('[data-i18n-alt]').forEach((el) => { el.setAttribute('alt', t(el.getAttribute('data-i18n-alt'))); });
  document.querySelectorAll('.lang-btn').forEach((b) => {
    const on = b.dataset.lang === lang;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  if (catalog) {
    renderHome();
    renderSeries();
    updateLifetimeUI();
    renderComingNotify();
    if (state.coming) renderComing();
    if (state.screen === 'quiz' && state.quiz) {
      if (state.quiz.phase === 'result') showQuizResult();
      else if (!state.quiz.answered) renderQuizPlay();
    } else {
      renderQuizSetup();
    }
    if (state.screen === 'study' && state.season) renderStudy();
    if (state.sheet === 'list' && state.season) openList();
    if (state.sheet === 'write' && state.season) renderWrite();
  }
  const wi = $('writeInput');
  if (wi) { wi.placeholder = t('write.ph'); wi.setAttribute('aria-label', t('write.inputAria')); }
  updateAudioButtons();
}


/* ───────────── 저장소 ───────────── */
function defaultStore() {
  return { v: 1, lifetime: false, series: 'essential', progress: {}, last: null, notify: false, speed: DEFAULT_SPEED, quizLast: null };
}
function loadStore() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && typeof s === 'object') {
        const merged = Object.assign(defaultStore(), s);
        // v1.1.1 이하의 '느리게 0.75×' 설정은 가장 가까운 0.8×로 이어받는다
        if (SPEEDS.indexOf(Number(s.speed)) === -1) merged.speed = s.slow ? 0.8 : DEFAULT_SPEED;
        merged.speed = normSpeed(merged.speed);
        delete merged.slow;
        return merged;
      }
    }
  } catch (e) { /* ignore */ }
  return defaultStore();
}
let store = loadStore();
function persist() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(store)); } catch (e) { /* ignore */ }
}
function prog(volId) {
  if (!store.progress || typeof store.progress !== 'object') store.progress = {};
  if (!store.progress[volId]) store.progress[volId] = { done: {}, fav: {} };
  const p = store.progress[volId];
  if (!p.done) p.done = {};
  if (!p.fav) p.fav = {};
  return p;
}
function doneCount(volId) {
  if (!store.progress || !store.progress[volId]) return 0;
  const d = store.progress[volId].done || {};
  return Object.keys(d).filter((k) => d[k]).length;
}

/* ───────────── 앱 상태 ───────────── */
let catalog = null;
const seriesById = {};
const seasonMetaById = {};
const seasonData = {};

const state = {
  screen: 'home',
  series: store.series === 'kpop' ? 'kpop' : 'essential',
  volId: 'vol1',
  idx: 0,
  season: null,
  auto: false,
  speed: normSpeed(store.speed),
  quiz: null,
  sheet: null,
  coming: null,
  writeMode: 'trace',
};
let quizSetupState = { type: 'meaning', volId: null };
let precacheInfo = { assets: 0, shell: 0, total: 0 };

/* ───────────── 유틸 ───────────── */
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function pad3(n) { return String(n).padStart(3, '0'); }
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
let toastTimer = null;
function toast(msg, ms = 2400) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

/* ───────────── 시즌 접근 ───────────── */
function isUnlocked(volId, n) {
  if (store.lifetime) return true;
  const meta = seasonMetaById[volId];
  return !!meta && n <= (meta.freeCount || 0);
}
function currentCard() {
  return state.season ? state.season.cards[state.idx] : null;
}
async function ensureSeason(volId) {
  if (seasonData[volId]) return seasonData[volId];
  const meta = seasonMetaById[volId];
  if (!meta || !meta.data) return null;
  const res = await fetch(meta.data);
  if (!res.ok) throw new Error('season fetch failed: ' + volId);
  seasonData[volId] = await res.json();
  return seasonData[volId];
}

/* ───────────── 화면 전환 ───────────── */
function setHash(h) {
  const target = '#' + h;
  if (location.hash !== target) {
    try { history.replaceState(null, '', target); } catch (e) { location.hash = h; }
  }
}
function showScreen(name) {
  state.screen = name;
  document.body.dataset.screen = name;
  ['home', 'study', 'quiz', 'series'].forEach((s) => {
    const el = $('screen-' + s);
    if (el) el.classList.toggle('active', s === name);
  });
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === name));
  const quizPlaying = name === 'quiz' && state.quiz && state.quiz.phase === 'play';
  const immersive = name === 'study' || quizPlaying;
  document.body.classList.toggle('immersive', !!immersive);
  document.body.classList.toggle('no-topbar', !!immersive);
  if (name !== 'study') stopAuto();
  if (name !== 'study') stopAudio();
  if (name !== 'study' && state.sheet === 'write') closeSheets();
  window.scrollTo(0, 0);
}

function routeFromHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const parts = raw.split('/');
  const p0 = parts[0];
  if (p0 === 'study') {
    const volId = parts[1] && seasonMetaById[parts[1]] ? parts[1] : ((store.last && store.last.volId) || 'vol1');
    const n = parts[2] ? parseInt(parts[2], 10) : null;
    openStudy(volId, isNaN(n) ? null : n, { updateHash: false });
  } else if (p0 === 'quiz') {
    state.quiz = null;
    showScreen('quiz');
    renderQuizSetup();
  } else if (p0 === 'series') {
    showScreen('series');
    renderSeries();
  } else {
    showScreen('home');
    renderHome();
  }
}

/* ───────────── 홈 렌더 ───────────── */
function renderSeriesTabs() {
  document.querySelectorAll('.series-tab').forEach((b) => {
    const on = b.dataset.series === state.series;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  $('homeEssential').hidden = state.series !== 'essential';
  $('homeKpop').hidden = state.series !== 'kpop';
}
function setSeriesTab(id) {
  state.series = id === 'kpop' ? 'kpop' : 'essential';
  store.series = state.series;
  persist();
  renderSeriesTabs();
}

function renderHero() {
  const lastVolId = (store.last && seasonMetaById[store.last.volId] && seasonMetaById[store.last.volId].status !== 'coming')
    ? store.last.volId : 'vol1';
  const m = seasonMetaById[lastVolId];
  const p = prog(lastVolId);
  const avail = m.available || 0;
  const limit = store.lifetime ? avail : Math.min(avail, m.freeCount || 0);
  let done = 0;
  for (let n = 1; n <= avail; n++) if (p.done[n]) done++;
  let nextN = null;
  for (let n = 1; n <= limit; n++) { if (!p.done[n]) { nextN = n; break; } }
  const pct = avail ? Math.round((done / avail) * 100) : 0;

  let sub, cta, mode = 'study';
  if (nextN != null) {
    sub = t('hero.learned', { done, avail, next: nextN });
    cta = done > 0 ? t('hero.continue') : t('hero.start');
  } else if (!store.lifetime && (m.freeCount || 0) < avail) {
    nextN = m.freeCount;
    sub = t('hero.freeDone', { free: m.freeCount, next: m.freeCount + 1 });
    cta = t('hero.unlockPass');
    mode = 'lifetime';
  } else {
    nextN = 1;
    sub = t('hero.allDone', { avail });
    cta = t('hero.review');
  }

  const C = 201.06;
  const off = C * (1 - pct / 100);
  $('heroCard').innerHTML = `
    <div class="hero-left">
      <div class="hero-kicker">${t('hero.kicker')}</div>
      <div class="hero-title">Vol. ${m.no} · ${esc(seasonTitle(m))}</div>
      <div class="hero-sub" id="heroSub">${esc(sub)}</div>
      <button class="hero-cta" id="heroContinueBtn" type="button">${esc(cta)}</button>
    </div>
    <div class="hero-ring" aria-hidden="true">
      <svg viewBox="0 0 80 80">
        <circle class="ring-bg" cx="40" cy="40" r="32"></circle>
        <circle class="ring-fg" cx="40" cy="40" r="32" style="stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:${off.toFixed(1)}"></circle>
      </svg>
      <div class="ring-label"><b>${pct}%</b><span>Vol.${m.no}</span></div>
    </div>`;
  $('heroContinueBtn').addEventListener('click', () => {
    if (mode === 'lifetime') openLifetime();
    else openStudy(lastVolId, nextN);
  });
}

function seasonCardHtml(se) {
  const done = doneCount(se.id);
  const avail = se.available || 0;
  const pct = avail ? Math.round((done / avail) * 100) : 0;
  const coming = se.status === 'coming';
  const meta = coming ? t('card.metaComing') : `${done} / ${avail} · ${pct}%`;
  return `
    <div class="season-top">
      <span class="season-emoji">${se.emoji}</span>
      <span class="season-badge">${esc(coming ? t('card.coming') : t('card.free'))}</span>
    </div>
    <div class="season-vol">VOL. ${String(se.no).padStart(2, '0')}</div>
    <div class="season-title">${esc(seasonTitle(se))}</div>
    ${coming ? '' : `<div class="season-bar"><span style="width:${pct}%"></span></div>`}
    <div class="season-meta">${esc(meta)}</div>`;
}

function renderSeasonGrid() {
  const grid = $('seasonGrid');
  grid.innerHTML = '';
  for (const se of seriesById['essential'].seasons) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'season-card status-' + se.status;
    b.dataset.vol = se.id;
    b.style.setProperty('--accent', se.accent);
    b.style.setProperty('--soft', se.soft);
    b.style.setProperty('--ink-c', se.ink);
    b.innerHTML = seasonCardHtml(se);
    b.addEventListener('click', () => {
      if (se.status === 'coming') openComing(se);
      else openStudy(se.id, null);
    });
    grid.appendChild(b);
  }
}

function renderKpopHome() {
  const s = seriesById['kpop'];
  if (!s) return;
  const box = $('homeKpop');
  box.innerHTML = `
    <div class="kpop-hero">
      <div class="kpop-badge">${esc(t('badge.coming'))}</div>
      <div class="kpop-title">🎵 K-POP Fan 1,000</div>
      <div class="kpop-sub">${t('kpop.sub')}</div>
      <button class="kpop-notify ${store.notify ? 'on' : ''}" id="kpopNotifyBtn" type="button">${store.notify ? t('notify.on') : t('notify.off')}</button>
    </div>
    <div class="section-head"><h2>${t('kpop.heading')}</h2><span class="section-note">${t('kpop.headingNote')}</span></div>
    <div class="season-grid" id="kpopGrid"></div>
    <p class="footnote">${t('kpop.footnote')}</p>`;
  const grid = box.querySelector('#kpopGrid');
  for (const se of s.seasons) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'season-card status-coming';
    b.style.setProperty('--accent', se.accent);
    b.style.setProperty('--soft', se.soft);
    b.style.setProperty('--ink-c', se.ink);
    b.innerHTML = `
      <div class="season-top"><span class="season-emoji">${se.emoji}</span><span class="season-badge">${esc(t('card.coming'))}</span></div>
      <div class="season-vol">VOL. ${String(se.no).padStart(2, '0')}</div>
      <div class="season-title">${esc(seasonTitle(se))}</div>
      <div class="season-meta">${esc(kdesc(se.id, se.desc))}</div>`;
    b.addEventListener('click', () => openComing(se));
    grid.appendChild(b);
  }
  box.querySelector('#kpopNotifyBtn').addEventListener('click', toggleNotify);
}

function renderHome() {
  renderSeriesTabs();
  renderHero();
  renderSeasonGrid();
  renderKpopHome();
}

/* ───────────── 학습 화면 ───────────── */
async function openStudy(volId, n, opts) {
  opts = opts || {};
  const meta = seasonMetaById[volId];
  if (!meta) return;
  if (meta.status === 'coming') { openComing(meta); return; }
  try {
    await ensureSeason(volId);
  } catch (e) {
    toast(t('toast.loadFail'));
    return;
  }
  state.volId = volId;
  state.season = seasonData[volId];
  const cards = state.season.cards;
  let idx = 0;
  if (n != null) {
    const i = cards.findIndex((c) => c.n === n);
    if (i >= 0) idx = i;
  } else if (store.last && store.last.volId === volId) {
    const i = cards.findIndex((c) => c.n === store.last.n);
    if (i >= 0) idx = i;
  }
  state.idx = idx;
  showScreen('study');
  renderStudy();
  if (opts.updateHash !== false) setHash(`study/${volId}/${cards[idx].n}`);
}

const prefetched = new Set();
function prefetchAudio(c) {
  for (const u of [c.w, c.e]) {
    if (prefetched.has(u)) continue;
    prefetched.add(u);
    fetch(u).catch(() => {});
  }
}
function prefetchImage(c) {
  try { const im = new Image(); im.src = c.img; } catch (e) { /* ignore */ }
}

function fitStudyTitle() {
  const el = $('studyTitle');
  if (!el) return;
  el.style.fontSize = '';
  if (el.scrollWidth <= el.clientWidth + 0.5) return;
  let fs = parseFloat(window.getComputedStyle(el).fontSize) || 15.5;
  for (let i = 0; i < 8 && fs > 10 && el.scrollWidth > el.clientWidth + 0.5; i++) {
    fs = Math.round((fs - 0.7) * 10) / 10;
    el.style.fontSize = fs + 'px';
  }
}

function renderStudy() {
  if (!state.season) return;
  const cards = state.season.cards;
  const i = state.idx;
  const c = cards[i];
  const meta = seasonMetaById[state.volId];
  const unlocked = isUnlocked(state.volId, c.n);
  const p = prog(state.volId);
  const isDone = !!p.done[c.n];
  const isFav = !!p.fav[c.n];

  $('studyTitle').textContent = `Vol. ${meta.no} · ${seasonShort(meta)}`;
  fitStudyTitle();
  $('studyCounter').textContent = `${i + 1} / ${cards.length}`;
  const fill = $('studyProgressFill');
  fill.style.width = `${((i + 1) / cards.length) * 100}%`;
  fill.style.background = meta.accent || '';

  const fc = $('flashcard');
  fc.classList.toggle('is-locked', !unlocked);
  fc.classList.toggle('is-done', isDone && unlocked);
  fc.classList.toggle('is-fav', isFav && unlocked);
  fc.style.transform = '';
  fc.style.opacity = '';

  const img = $('cardImg');
  if (unlocked) {
    if (img.getAttribute('src') !== c.img) img.src = c.img;
    img.alt = c.ko;
    prefetchAudio(c);
    if (cards[i + 1] && isUnlocked(state.volId, cards[i + 1].n)) prefetchImage(cards[i + 1]);
    if (cards[i - 1] && isUnlocked(state.volId, cards[i - 1].n)) prefetchImage(cards[i - 1]);
  } else {
    img.removeAttribute('src');
    img.alt = '';
  }

  $('lockSub').textContent = t('lock.subDynamic', { free: meta.freeCount, vol: meta.no, n: c.n });
  const wp = $('wordPanel');
  wp.classList.toggle('is-locked', !unlocked);
  $('lockedNote').hidden = unlocked;
  $('wordKo').textContent = c.ko;
  $('wordRom').textContent = c.rom;
  $('wordEn').textContent = c.en;
  $('exKo').textContent = c.ex_ko;
  $('exEn').textContent = c.ex_en;

  const favBtn = $('favBtn');
  favBtn.textContent = isFav ? '♥' : '♡';
  favBtn.classList.toggle('active', isFav);
  favBtn.disabled = !unlocked;
  favBtn.setAttribute('aria-pressed', isFav ? 'true' : 'false');

  const doneBtn = $('btnDone');
  doneBtn.disabled = !unlocked;
  doneBtn.classList.toggle('is-done', isDone);
  doneBtn.textContent = !unlocked ? t('study.doneLocked') : (isDone ? t('study.doneDone') : t('study.done'));

  $('btnWord').disabled = !unlocked;
  $('btnEx').disabled = !unlocked;
  $('btnSpeed').disabled = !unlocked;
  $('btnAuto').disabled = !unlocked;
  $('openWriteBtn').disabled = !unlocked;

  $('btnPrev').disabled = i === 0;
  $('btnNext').disabled = i === cards.length - 1;

  updateAudioButtons();
}

function goTo(idx, opts) {
  opts = opts || {};
  if (!state.season) return;
  const cards = state.season.cards;
  const ni = Math.max(0, Math.min(cards.length - 1, idx));
  stopAudio();
  state.idx = ni;
  store.last = { volId: state.volId, n: cards[ni].n };
  persist();
  renderStudy();
  setHash(`study/${state.volId}/${cards[ni].n}`);
  if (opts.auto && state.auto) playCardAudio('w');
}

function toggleDone() {
  const c = currentCard();
  if (!c || !isUnlocked(state.volId, c.n)) return;
  const p = prog(state.volId);
  const meta = seasonMetaById[state.volId];
  if (p.done[c.n]) {
    delete p.done[c.n];
  } else {
    p.done[c.n] = 1;
  }
  persist();
  renderStudy();
  renderHero();
  renderSeasonGrid();
  if (p.done[c.n] && !store.lifetime && (meta.freeCount || 0) < (meta.available || 0) && state.volId === 'vol1' && c.n === meta.freeCount) {
    toast(t('toast.freeDone', { free: meta.freeCount, next: meta.freeCount + 1 }));
  }
}

function toggleFav() {
  const c = currentCard();
  if (!c || !isUnlocked(state.volId, c.n)) return;
  const p = prog(state.volId);
  if (p.fav[c.n]) delete p.fav[c.n];
  else p.fav[c.n] = 1;
  persist();
  renderStudy();
}

/* ───────────── 오디오 ───────────── */
let playingKind = null;
let autoTimer = null;

function clearAutoTimer() {
  if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
}
function updateAudioButtons() {
  $('btnWord').classList.toggle('playing', playingKind === 'w');
  $('btnEx').classList.toggle('playing', playingKind === 'e');
  const sp = $('btnSpeed');
  const rate = normSpeed(state.speed);
  sp.classList.toggle('active', rate !== DEFAULT_SPEED);
  sp.textContent = t('speed.label', { rate: fmtSpeed(rate) });
  sp.setAttribute('aria-label', t('speed.aria', { rate: fmtSpeed(rate) }));
  const auto = $('btnAuto');
  auto.classList.toggle('active', !!state.auto);
  auto.textContent = state.auto ? t('auto.on') : t('auto.off');
  updateWriteAudioButtons();
}
function setPlayerSpeed(player) {
  if (!player) return;
  const rate = normSpeed(state.speed);
  try {
    player.defaultPlaybackRate = rate;
    player.playbackRate = rate;
  } catch (e) { /* ignore */ }
  // 목소리 톤(피치)은 유지 — 표준 + 브라우저별 속성 모두 설정
  try {
    player.preservesPitch = true;
    player.webkitPreservesPitch = true;
    player.mozPreservesPitch = true;
  } catch (e) { /* ignore */ }
}
function stopAudio() {
  clearAutoTimer();
  try { els.player.pause(); } catch (e) { /* ignore */ }
  playingKind = null;
  updateAudioButtons();
}
function stopAuto() {
  clearAutoTimer();
  if (state.auto) { state.auto = false; updateAudioButtons(); }
}
function playCardAudio(kind) {
  const c = currentCard();
  if (!c || !isUnlocked(state.volId, c.n)) return;
  clearAutoTimer();
  const player = els.player;
  try { player.pause(); } catch (e) { /* ignore */ }
  player.src = kind === 'w' ? c.w : c.e;
  setPlayerSpeed(player);
  playingKind = kind;
  updateAudioButtons();
  const p = player.play();
  if (p && p.catch) {
    p.catch(() => { playingKind = null; updateAudioButtons(); });
  }
}
function cycleSpeed() {
  const cur = normSpeed(state.speed);
  const next = SPEEDS[(SPEEDS.indexOf(cur) + 1) % SPEEDS.length];
  state.speed = next;
  store.speed = next;
  persist();
  // 재생 중이어도 즉시 새 속도로 반영
  if (els.player) setPlayerSpeed(els.player);
  updateAudioButtons();
}
function toggleAuto() {
  const c = currentCard();
  if (!c || !isUnlocked(state.volId, c.n)) return;
  state.auto = !state.auto;
  if (state.auto) playCardAudio('w');
  else stopAudio();
  updateAudioButtons();
}

function bindAudioEvents() {
  const player = els.player;
  // 카드가 바뀌거나 재생이 시작될 때도 속도·피치 유지 설정을 다시 보장
  player.addEventListener('loadedmetadata', () => setPlayerSpeed(player));
  player.addEventListener('play', () => setPlayerSpeed(player));
  player.addEventListener('ended', () => {
    const endedKind = playingKind;
    playingKind = null;
    updateAudioButtons();
    if (state.screen !== 'study' || !state.auto || !endedKind) return;
    if (endedKind === 'w') {
      playCardAudio('e');
    } else if (endedKind === 'e') {
      autoTimer = setTimeout(() => {
        autoTimer = null;
        if (!state.auto || state.screen !== 'study') return;
        if (state.idx < state.season.cards.length - 1) {
          goTo(state.idx + 1);
          playCardAudio('w');
        } else {
          state.auto = false;
          updateAudioButtons();
          toast(t('toast.lastCard'));
        }
      }, 800);
    }
  });
  player.addEventListener('pause', () => {
    if (state.screen !== 'study') return;
    // 자연 종료가 아닌 일시정지(수동) 시 상태 정리는 stopAudio/ended가 담당
  });
  player.addEventListener('error', () => {
    if (playingKind) { playingKind = null; updateAudioButtons(); }
  });
}

/* ───────────── 스와이프(드래그) ───────────── */
let dragState = null;
let suppressClickUntil = 0;
function bindSwipe() {
  const stage = $('cardStage');
  const fc = $('flashcard');
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragState = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, id: e.pointerId };
    fc.classList.add('dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragState || e.pointerId !== dragState.id) return;
    dragState.dx = e.clientX - dragState.x;
    dragState.dy = e.clientY - dragState.y;
    if (Math.abs(dragState.dx) > Math.abs(dragState.dy)) {
      const dx = dragState.dx;
      fc.style.transform = `translateX(${dx}px) rotate(${dx / 28}deg)`;
      fc.style.opacity = String(Math.max(0.55, 1 - Math.abs(dx) / 420));
    }
  });
  const finish = (e) => {
    if (!dragState || e.pointerId !== dragState.id) return;
    const d = dragState;
    dragState = null;
    fc.classList.remove('dragging');
    fc.style.transform = '';
    fc.style.opacity = '';
    if (Math.abs(d.dx) > 56 && Math.abs(d.dx) > Math.abs(d.dy)) {
      suppressClickUntil = Date.now() + 300;
      goTo(state.idx + (d.dx < 0 ? 1 : -1), { auto: state.auto });
    }
  };
  window.addEventListener('pointerup', finish);
  window.addEventListener('pointercancel', finish);
}

/* ───────────── 단어 목록 시트 ───────────── */
function openList() {
  if (!state.season) return;
  const cards = state.season.cards;
  const p = prog(state.volId);
  const meta = seasonMetaById[state.volId];
  $('listTitle').textContent = `Vol. ${meta.no} · ${seasonTitle(state.season)} (${cards.length})`;
  const body = $('listBody');
  body.innerHTML = '';
  cards.forEach((c, i) => {
    const unlocked = isUnlocked(state.volId, c.n);
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'list-row' + (i === state.idx ? ' current' : '') + (unlocked ? '' : ' locked');
    row.dataset.n = String(c.n);
    row.innerHTML = `
      <span class="list-num">${String(c.n).padStart(2, '0')}</span>
      <span class="list-txt"><b>${esc(c.ko)}</b><em>${esc(c.en)}</em></span>
      <span class="list-marks">${unlocked ? '' : '🔒'}${p.fav[c.n] ? '<i class="mk-fav">♥</i>' : ''}${p.done[c.n] ? '<i class="mk-done">✓</i>' : ''}</span>`;
    row.addEventListener('click', () => {
      closeSheets();
      goTo(i, { auto: state.auto });
    });
    body.appendChild(row);
  });
  if (state.season.upcoming && state.season.upcoming.length) {
    const label = document.createElement('div');
    label.className = 'list-head-label';
    label.textContent = t('list.upcoming', { n: state.season.upcoming.length });
    body.appendChild(label);
    for (const u of state.season.upcoming) {
      const row = document.createElement('div');
      row.className = 'list-row upcoming';
      row.innerHTML = `
        <span class="list-num">${String(u.n).padStart(2, '0')}</span>
        <span class="list-txt"><b>${esc(u.ko)}</b><em>${esc(u.en)}${esc(t('list.coming'))}</em></span>
        <span class="list-marks">🔒</span>`;
      body.appendChild(row);
    }
  }
  openSheet('list');
}

/* ───────────── 단어 적기 연습 (Write · Trace + Type) ───────────── */
let traceCanvasEl = null;
let traceCtx = null;
let traceDpr = 1;
let traceSize = { w: 0, h: 0 };
let traceStrokes = [];
let traceDrawing = null;

function normalizeKo(s) {
  return String(s == null ? '' : s)
    .normalize('NFC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .trim()
    .replace(/\s+/g, ' ');
}

function openWrite(mode) {
  const c = currentCard();
  if (!c) return;
  if (!isUnlocked(state.volId, c.n)) { openLifetime(); return; }
  stopAuto();
  stopAudio();
  if (mode === 'trace' || mode === 'type') state.writeMode = mode;
  renderWrite();
  openSheet('write');
  if (state.writeMode === 'type') focusWriteInput(360);
}

function focusWriteInput(delay) {
  setTimeout(() => {
    if (state.sheet !== 'write' || state.writeMode !== 'type') return;
    const inp = $('writeInput');
    if (!inp) return;
    try { inp.focus({ preventScroll: true }); } catch (e) { try { inp.focus(); } catch (e2) { /* ignore */ } }
  }, delay || 0);
}

function renderWrite() {
  if (!state.season) return;
  const cards = state.season.cards;
  const c = cards[state.idx];
  if (!c) return;

  document.querySelectorAll('.write-tab').forEach((b) => {
    const on = b.dataset.wmode === state.writeMode;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  const isTrace = state.writeMode !== 'type';
  $('writeTracePanel').hidden = !isTrace;
  $('writeTypePanel').hidden = isTrace;
  $('writeCounter').textContent = t('write.counter', { i: state.idx + 1, n: cards.length });
  $('writePrevBtn').disabled = state.idx === 0;
  $('writeNextBtn').disabled = state.idx === cards.length - 1;

  if (isTrace) {
    traceStrokes = [];
    traceDrawing = null;
    $('traceCanvas').setAttribute('aria-label', t('write.canvasAria') + ' · ' + c.ko);
    setupTraceCanvas();
    updateTraceButtons();
  } else {
    const img = $('writeImg');
    if (img.getAttribute('src') !== c.img) { img.removeAttribute('src'); img.src = c.img; }
    img.alt = '';
    $('writeEn').textContent = c.en;
    const inp = $('writeInput');
    inp.value = '';
    inp.classList.remove('ok', 'ng');
    inp.placeholder = t('write.ph');
    inp.setAttribute('aria-label', t('write.inputAria'));
    resetWriteFeedback();
  }
  updateWriteAudioButtons();
}

function resetWriteFeedback() {
  const fb = $('writeFeedback');
  fb.hidden = true;
  fb.className = 'write-feedback';
  fb.innerHTML = '';
  const box = $('writeAnswerBox');
  box.hidden = true;
  box.innerHTML = '';
  const rb = $('writeRevealBtn');
  rb.hidden = false;
  rb.disabled = false;
}

function updateTraceButtons() {
  const has = traceStrokes.length > 0;
  const u = $('traceUndoBtn');
  const cl = $('traceClearBtn');
  if (u) u.disabled = !has;
  if (cl) cl.disabled = !has;
}

function updateWriteAudioButtons() {
  const on = playingKind === 'w';
  document.querySelectorAll('.write-audio-btn').forEach((b) => b.classList.toggle('playing', on));
}

function loadTraceFont() {
  try {
    if (!document.fonts || !document.fonts.load) { redrawTrace(); return; }
    document.fonts.load('400 80px Jua').then(() => {
      if (state.sheet === 'write' && state.writeMode !== 'type') redrawTrace();
    }).catch(() => {});
  } catch (e) { /* ignore */ }
}

function setupTraceCanvas() {
  const cv = $('traceCanvas');
  if (!cv) return;
  const rect = cv.getBoundingClientRect();
  const w = Math.max(200, Math.round(rect.width || 354));
  const h = Math.max(160, Math.round(rect.height || 220));
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
  }
  traceCanvasEl = cv;
  traceCtx = cv.getContext('2d');
  traceDpr = dpr;
  traceSize = { w, h };
  redrawTrace();
  loadTraceFont();
}

function tracePoint(e) {
  const r = traceCanvasEl.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

function drawTraceStroke(ctx, pts) {
  if (!pts || !pts.length) return;
  ctx.strokeStyle = '#E8673A';
  ctx.fillStyle = '#E8673A';
  ctx.lineWidth = 8.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, 4.2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2;
    const my = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
}

function redrawTrace() {
  if (!traceCtx || !state.season) return;
  const c = state.season.cards[state.idx];
  if (!c) return;
  const ctx = traceCtx;
  const w = traceSize.w;
  const h = traceSize.h;
  ctx.setTransform(traceDpr, 0, 0, traceDpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#FFFCF6';
  ctx.fillRect(0, 0, w, h);

  const padX = 14;
  const cy = h / 2;
  const maxW = w - padX * 2;
  let size = Math.min(124, Math.round(h * 0.6));
  ctx.font = `400 ${size}px Jua, 'Noto Sans KR', sans-serif`;
  let tw = ctx.measureText(c.ko).width || size * c.ko.length;
  if (tw > maxW * 0.94) {
    size = Math.max(24, Math.floor(size * (maxW * 0.94) / tw));
    ctx.font = `400 ${size}px Jua, 'Noto Sans KR', sans-serif`;
  }

  // 쓰기 노트 가로 가이드선
  const topY = Math.round(cy - size * 0.5);
  const botY = Math.round(cy + size * 0.52);
  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(240, 166, 60, 0.42)';
  ctx.beginPath();
  ctx.moveTo(padX, topY); ctx.lineTo(w - padX, topY);
  ctx.moveTo(padX, botY); ctx.lineTo(w - padX, botY);
  ctx.stroke();
  ctx.restore();

  // 연한 한글 가이드 글자
  const ty = cy + size * 0.03;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(62, 42, 30, 0.10)';
  ctx.fillText(c.ko, w / 2, ty);
  ctx.lineWidth = Math.max(1.1, size * 0.013);
  ctx.strokeStyle = 'rgba(62, 42, 30, 0.22)';
  ctx.strokeText(c.ko, w / 2, ty);

  // 내가 그린 획
  for (const pts of traceStrokes) drawTraceStroke(ctx, pts);
}

function traceUndo() {
  if (!traceStrokes.length) return;
  traceStrokes.pop();
  traceDrawing = null;
  redrawTrace();
  updateTraceButtons();
}

function traceClear() {
  if (!traceStrokes.length) return;
  traceStrokes = [];
  traceDrawing = null;
  redrawTrace();
  updateTraceButtons();
}

function bindTraceCanvas() {
  const cv = $('traceCanvas');
  if (!cv) return;
  cv.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    const pts = [tracePoint(e)];
    traceStrokes.push(pts);
    traceDrawing = { id: e.pointerId, pts };
    updateTraceButtons();
    redrawTrace();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!traceDrawing || e.pointerId !== traceDrawing.id) return;
    e.preventDefault();
    const p = tracePoint(e);
    const pts = traceDrawing.pts;
    const last = pts[pts.length - 1];
    if (Math.abs(p.x - last.x) + Math.abs(p.y - last.y) < 1.2) return;
    pts.push(p);
    redrawTrace();
  });
  const end = (e) => {
    if (!traceDrawing || e.pointerId !== traceDrawing.id) return;
    traceDrawing = null;
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('lostpointercapture', end);
}

function writeAudio() {
  const c = currentCard();
  if (!c || !isUnlocked(state.volId, c.n)) return;
  playCardAudio('w');
  updateWriteAudioButtons();
}

function writeCheck() {
  if (!state.season || state.writeMode !== 'type') return;
  const c = currentCard();
  if (!c) return;
  const inp = $('writeInput');
  const fb = $('writeFeedback');
  const val = normalizeKo(inp.value);
  if (!val) {
    fb.hidden = false;
    fb.className = 'write-feedback ng';
    fb.innerHTML = `<b>${esc(t('write.empty'))}</b>`;
    inp.classList.remove('ok');
    inp.classList.add('ng');
    try { inp.focus(); } catch (e) { /* ignore */ }
    return;
  }
  const target = normalizeKo(c.ko);
  const ok = val === target || val.replace(/\s+/g, '') === target.replace(/\s+/g, '');
  inp.classList.toggle('ok', ok);
  inp.classList.toggle('ng', !ok);
  fb.hidden = false;
  if (ok) {
    fb.className = 'write-feedback ok';
    fb.innerHTML = `<b>${esc(t('write.correct'))}</b><span>${esc(c.ko)} <small>${esc(c.rom)}</small></span>`;
    $('writeRevealBtn').hidden = true;
    $('writeAnswerBox').hidden = true;
  } else {
    fb.className = 'write-feedback ng';
    fb.innerHTML = `<b>${esc(t('write.tryAgain'))}</b><span><small>${esc(t('write.tryHint'))}</small></span>`;
  }
}

function writeReveal() {
  if (!state.season || state.writeMode !== 'type') return;
  const c = currentCard();
  if (!c) return;
  const box = $('writeAnswerBox');
  box.hidden = false;
  box.innerHTML = t('write.answer', { answer: '<b>' + esc(c.ko) + '</b> <small>' + esc(c.rom) + '</small>' });
  $('writeRevealBtn').hidden = true;
}

function writeGo(delta) {
  if (!state.season) return;
  const cards = state.season.cards;
  const ni = state.idx + delta;
  if (ni < 0 || ni >= cards.length) return;
  goTo(ni);
  renderWrite();
  if (state.writeMode === 'type') focusWriteInput(60);
}

/* ───────────── 바텀시트 공통 ───────────── */
function openSheet(name) {
  const map = { lifetime: 'lifetimeSheet', coming: 'comingSheet', list: 'listSheet', write: 'writeSheet' };
  const el = $(map[name]);
  if (!el) return;
  document.querySelectorAll('.sheet').forEach((s) => s.classList.remove('open'));
  state.sheet = name;
  document.body.classList.toggle('write-open', name === 'write');
  $('sheetBackdrop').classList.add('show');
  el.classList.add('open');
  document.body.classList.add('sheet-open');
  if (name === 'lifetime') updateLifetimeUI();
}
function closeSheets() {
  document.querySelectorAll('.sheet').forEach((s) => s.classList.remove('open'));
  document.body.classList.remove('write-open');
  $('sheetBackdrop').classList.remove('show');
  document.body.classList.remove('sheet-open');
  state.sheet = null;
}
function openLifetime() {
  openSheet('lifetime');
}
function updateLifetimeUI() {
  const on = !!store.lifetime;
  const tb = $('toggleLifetimeBtn');
  tb.textContent = on ? t('lifetime.toggleOn') : t('lifetime.toggleOff');
  tb.classList.toggle('is-on', on);
  $('lifetimeSub').textContent = on ? t('lifetime.subOn') : t('lifetime.subOff');
  const pp = $('openLifetimeBtn');
  pp.textContent = on ? t('pill.on') : t('pill.off');
  pp.classList.toggle('is-lifetime', on);
}
function toggleLifetime() {
  store.lifetime = !store.lifetime;
  persist();
  updateLifetimeUI();
  renderHero();
  renderSeasonGrid();
  renderSeries();
  if (state.screen === 'study') { stopAudio(); renderStudy(); }
  if (state.screen === 'quiz' && !state.quiz) renderQuizSetup();
  toast(store.lifetime ? t('toast.lifeOn') : t('toast.lifeOff'));
}

function renderComing() {
  const se = state.coming;
  if (!se) return;
  $('comingEmoji').textContent = se.emoji;
  const prefix = se.id.indexOf('kvol') === 0 ? 'K-POP Fan · ' : `Vol. ${se.no} · `;
  $('comingTitle').textContent = prefix + seasonTitle(se);
  const total = se.total || 100;
  const desc = kdesc(se.id, se.desc);
  $('comingDesc').textContent = desc ? t('coming.suffix', { desc, total }) : t('coming.descOnly', { total });
  $('comingNote').textContent = se.tentative ? t('coming.noteTentative') : t('coming.note');
  renderComingNotify();
}
function openComing(se) {
  state.coming = se;
  renderComing();
  openSheet('coming');
}
function renderComingNotify() {
  const b = $('comingNotifyBtn');
  if (!b) return;
  b.textContent = store.notify ? t('notify.on') : t('notify.off');
}
function toggleNotify() {
  store.notify = !store.notify;
  persist();
  renderKpopHome();
  renderSeries();
  renderComingNotify();
  toast(store.notify ? t('toast.notifyOn') : t('toast.notifyOff'));
}

/* ───────────── 시리즈 & 평생권 화면 ───────────── */
function renderSeries() {
  const box = $('seriesCards');
  if (!box || !seriesById['essential']) return;
  const kp = seriesById['kpop'];
  const v1 = seasonMetaById['vol1'];
  const v2 = seasonMetaById['vol2'];
  const done1 = doneCount('vol1');
  const done2 = doneCount('vol2');
  const lt = catalog.lifetime;
  box.innerHTML = `
    <div class="series-card ess">
      <div class="sc-head">
        <span class="sc-emoji">🍰</span>
        <div><div class="sc-name">Essential 1,000</div><div class="sc-sub">${t('series.ess.sub')}</div></div>
        <span class="sc-pill live">${esc(t('badge.live'))}</span>
      </div>
      <div class="sc-stats">
        <div><b>${v1.available}</b><span>${t('series.ess.v1')}</span></div>
        <div><b>${v2.available}<small>/100</small></b><span>${t('series.ess.v2')}</span></div>
        <div><b>${done1 + done2}</b><span>${t('series.ess.learned')}</span></div>
      </div>
    </div>
    <div class="series-card kpop">
      <div class="sc-head">
        <span class="sc-emoji">🎵</span>
        <div><div class="sc-name">K-POP Fan 1,000</div><div class="sc-sub">${t('series.kpop.sub')}</div></div>
        <span class="sc-pill soon">${esc(t('badge.coming'))}</span>
      </div>
      <div class="sc-desc">${t('series.kpop.desc')}</div>
      <div class="kpop-mini-list">${kp.seasons.map((s) => `<span class="kpop-mini">${s.emoji} ${esc(seasonShort(s))}</span>`).join('')}</div>
      <button class="kpop-notify ${store.notify ? 'on' : ''}" id="seriesKpopNotifyBtn" type="button">${store.notify ? t('notify.on') : t('notify.off')}</button>
    </div>
    <div class="lifetime-panel">
      <div class="lp-head">
        <span class="lp-emoji">💎</span>
        <div><div class="lp-title">${t('series.lp.title')}</div>
          <div class="lp-sub">${t('series.lp.sub', { price: esc(lt.priceLabel) })}</div></div>
      </div>
      <ul class="lp-list">
        <li>${t('series.lp.li1')}</li>
        <li>${t('series.lp.li2')}</li>
        <li>${t('series.lp.li3')}</li>
        <li>${t('series.lp.li4')}</li>
        <li>${t('series.lp.li5')}</li>
      </ul>
      <button class="primary-btn ${store.lifetime ? 'is-on' : ''}" id="seriesLifetimeOpenBtn" type="button">${store.lifetime ? t('series.lp.btnOn') : t('series.lp.btnOff')}</button>
    </div>`;
  box.querySelector('#seriesLifetimeOpenBtn').addEventListener('click', openLifetime);
  box.querySelector('#seriesKpopNotifyBtn').addEventListener('click', toggleNotify);
  updateOfflineStatus();
}

/* ───────────── 오프라인 저장 ───────────── */
async function loadPrecacheInfo() {
  try {
    const res = await fetch('data/precache-info.json');
    if (res.ok) precacheInfo = await res.json();
  } catch (e) { /* ignore */ }
}
async function updateOfflineStatus() {
  const el = $('offlineSaveStatus');
  if (!el) return;
  if (!('caches' in window)) { el.textContent = t('offline.unsupported'); return; }
  try {
    const keys = await caches.keys();
    let cached = 0;
    for (const k of keys) {
      if (k.endsWith('-assets')) {
        const c = await caches.open(k);
        cached += (await c.keys()).length;
      }
    }
    const total = precacheInfo.assets || 0;
    if (total && cached >= total) el.textContent = t('offline.savedAll', { cached, total });
    else if (total) el.textContent = cached ? t('offline.saved', { cached, total }) : t('offline.notSavedFiles', { total });
    else el.textContent = cached ? t('offline.savedCount', { cached }) : t('offline.notSaved');
  } catch (e) { el.textContent = t('offline.checkFail'); }
}
async function startOfflineSave() {
  if (!('serviceWorker' in navigator)) { toast(t('offline.unsupportedToast')); return; }
  try {
    const reg = await navigator.serviceWorker.ready;
    const sw = reg.active || reg.waiting || reg.installing;
    if (!sw) { toast(t('offline.retryToast')); return; }
    const el = $('offlineSaveStatus');
    if (el) el.textContent = t('offline.saving');
    sw.postMessage({ type: 'CACHE_ALL' });
    toast(t('offline.startedToast'));
  } catch (e) { toast(t('offline.failToast')); }
}
function onSwMessage(e) {
  const d = e.data || {};
  if (d.type === 'CACHE_PROGRESS') {
    const el = $('offlineSaveStatus');
    if (el) el.textContent = t('offline.progress', { pct: Math.round((d.done / d.total) * 100), done: d.done, total: d.total });
  }
  if (d.type === 'CACHE_DONE') {
    toast(t('offline.doneToast', { total: d.total }));
    updateOfflineStatus();
  }
}

/* ───────────── 미니 퀴즈 ───────────── */
function quizPoolCount(volId) {
  const m = seasonMetaById[volId];
  if (!m) return 0;
  return store.lifetime ? (m.available || 0) : Math.min(m.available || 0, m.freeCount || 0);
}
function quizTypeLabel(type) { return type === 'listening' ? t('quiz.type.listening') : t('quiz.type.meaning'); }

function renderQuizSetup() {
  const setup = $('quizSetup');
  const chips = $('quizSeasonChips');
  chips.innerHTML = '';
  const availSeasons = seriesById['essential'].seasons.filter((s) => s.status !== 'coming');
  if (!quizSetupState.volId || !availSeasons.find((s) => s.id === quizSetupState.volId)) {
    const lastVol = store.last && seasonMetaById[store.last.volId];
    quizSetupState.volId = (lastVol && lastVol.status !== 'coming') ? lastVol.id : 'vol1';
  }
  for (const s of availSeasons) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (s.id === quizSetupState.volId ? ' active' : '');
    b.dataset.vol = s.id;
    b.textContent = `${s.emoji} Vol.${s.no} ${seasonShort(s)}`;
    b.addEventListener('click', () => { quizSetupState.volId = s.id; renderQuizSetup(); });
    chips.appendChild(b);
  }
  document.querySelectorAll('.quiz-type-card').forEach((el) => el.classList.toggle('active', el.dataset.qtype === quizSetupState.type));

  const m = seasonMetaById[quizSetupState.volId];
  const poolN = quizPoolCount(quizSetupState.volId);
  let note;
  if (poolN < (m.available || 0)) note = t('quiz.range.free', { vol: m.no, free: m.freeCount, pool: poolN });
  else note = t('quiz.range.all', { vol: m.no, pool: poolN });
  $('quizRangeNote').textContent = note;
  $('startQuizBtn').disabled = poolN < 4;
  if (poolN < 4) $('quizRangeNote').textContent = t('quiz.tooFew');

  const lastEl = $('quizLast');
  if (store.quizLast) {
    const q = store.quizLast;
    const d = new Date(q.at || Date.now());
    const ds = `${d.getMonth() + 1}/${d.getDate()}`;
    lastEl.textContent = t('quiz.last', { type: quizTypeLabel(q.type), score: q.score, total: q.total, date: ds });
  } else {
    lastEl.textContent = t('quiz.noLast');
  }

  setup.hidden = false;
  $('quizPlay').hidden = true;
  $('quizResult').hidden = true;
}

function buildQuestions(pool, type, count) {
  const key = type === 'meaning' ? 'en' : 'ko';
  const targets = shuffle(pool).slice(0, Math.min(count, pool.length));
  return targets.map((t) => {
    const others = pool.filter((c) => c.n !== t.n && c[key] !== t[key]);
    const distract = shuffle(others).slice(0, 3);
    const opts = shuffle([t].concat(distract)).map((c) => ({ n: c.n, text: c[key], correct: c.n === t.n }));
    return { target: t, options: opts };
  });
}

async function startQuiz() {
  const volId = quizSetupState.volId;
  const meta = seasonMetaById[volId];
  if (!meta) return;
  try { await ensureSeason(volId); } catch (e) { toast(t('quiz.loadFail')); return; }
  const season = seasonData[volId];
  const pool = season.cards.filter((c) => isUnlocked(volId, c.n));
  if (pool.length < 4) { toast(t('quiz.tooFew')); return; }
  const questions = buildQuestions(pool, quizSetupState.type, QUIZ_LEN);
  state.quiz = {
    type: quizSetupState.type, volId, questions, qIdx: 0, score: 0, answers: [], phase: 'play', answered: false,
  };
  showScreen('quiz');
  setHash('quiz');
  renderQuizDots();
  renderQuizPlay();
}

function renderQuizDots() {
  const q = state.quiz;
  if (!q) return;
  $('quizDots').innerHTML = q.questions.map((_, i) => {
    let cls = 'qdot';
    if (i < q.qIdx || (i === q.qIdx && q.answered)) {
      const a = q.answers[i];
      cls += (a && a.correct) ? ' ok' : ' ng';
    }
    if (i === q.qIdx) cls += ' current';
    return `<span class="${cls}"></span>`;
  }).join('');
}

function playQuizAudio(card) {
  const player = els.player;
  try { player.pause(); } catch (e) { /* ignore */ }
  playingKind = null;
  player.src = card.w;
  setPlayerSpeed(player);
  updateAudioButtons();
  const p = player.play();
  if (p && p.catch) p.catch(() => {});
}

function renderQuizPlay() {
  const q = state.quiz;
  if (!q) return;
  const cur = q.questions[q.qIdx];
  const card = cur.target;
  q.answered = false;

  document.body.classList.add('immersive', 'no-topbar');
  $('quizSetup').hidden = true;
  $('quizResult').hidden = true;
  $('quizPlay').hidden = false;
  $('quizScorePill').textContent = `⭐ ${q.score}`;
  renderQuizDots();

  const prompt = $('quizPrompt');
  if (q.type === 'meaning') {
    prompt.innerHTML = `
      <div class="quiz-thumb"><img src="${card.img}" alt="" draggable="false"></div>
      <div class="quiz-word">${esc(card.ko)}</div>
      <div class="quiz-rom">${esc(card.rom)}</div>
      <div class="quiz-q-label">${t('quiz.label.meaning')}</div>`;
  } else {
    prompt.innerHTML = `
      <button class="big-speaker" id="quizReplayBtn" type="button" aria-label="${esc(t('quiz.replayAria'))}">🔊</button>
      <div class="quiz-q-label">${t('quiz.label.listening')}</div>`;
    $('quizReplayBtn').addEventListener('click', () => playQuizAudio(card));
  }

  const optBox = $('quizOptions');
  optBox.innerHTML = '';
  cur.options.forEach((o, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'quiz-option';
    b.dataset.idx = String(i);
    b.innerHTML = `<span class="opt-key">${'ABCD'[i]}</span><span class="opt-text">${esc(o.text)}</span>`;
    b.addEventListener('click', () => answerQuiz(i));
    optBox.appendChild(b);
  });

  const fb = $('quizFeedback');
  fb.hidden = true;
  fb.className = 'quiz-feedback';
  fb.innerHTML = '';
  const nb = $('quizNextBtn');
  nb.hidden = true;
  nb.textContent = q.qIdx === q.questions.length - 1 ? t('quiz.result') : t('quiz.next');

  if (q.type === 'listening') playQuizAudio(card);
}

function answerQuiz(i) {
  const q = state.quiz;
  if (!q || q.answered) return;
  q.answered = true;
  const cur = q.questions[q.qIdx];
  const card = cur.target;
  const chosen = cur.options[i];
  const correct = !!chosen.correct;
  if (correct) q.score++;
  q.answers.push({
    n: card.n, ko: card.ko, en: card.en, ex_ko: card.ex_ko, ex_en: card.ex_en, img: card.img, w: card.w,
    chosen: chosen.text, correct,
  });
  const btns = Array.from($('quizOptions').querySelectorAll('.quiz-option'));
  btns.forEach((b, bi) => {
    b.disabled = true;
    if (cur.options[bi].correct) b.classList.add('correct');
    else if (bi === i) b.classList.add('wrong');
    else b.classList.add('dim');
  });
  const fb = $('quizFeedback');
  fb.hidden = false;
  fb.className = 'quiz-feedback ' + (correct ? 'ok' : 'ng');
  const correctOpt = cur.options.find((o) => o.correct);
  if (correct) {
    fb.innerHTML = `<b>${esc(t('quiz.fb.correct'))}</b><span>${esc(card.ko)} — ${esc(card.en)}</span><small>${esc(card.ex_ko)} · ${esc(card.ex_en)}</small>`;
  } else {
    fb.innerHTML = `<b>${esc(t('quiz.fb.wrong'))}</b><span>${t('quiz.fb.answer', { answer: '<strong>' + esc(correctOpt.text) + '</strong>' })}</span><small>${esc(card.ko)} — ${esc(card.en)} · ${esc(card.ex_ko)}</small>`;
  }
  $('quizScorePill').textContent = `⭐ ${q.score}`;
  renderQuizDots();
  $('quizNextBtn').hidden = false;
}

function quizNext() {
  const q = state.quiz;
  if (!q) return;
  q.qIdx++;
  if (q.qIdx >= q.questions.length) showQuizResult();
  else renderQuizPlay();
}

function showQuizResult() {
  const q = state.quiz;
  if (!q) return;
  q.phase = 'result';
  document.body.classList.remove('immersive', 'no-topbar');
  document.body.dataset.screen = 'quiz';
  $('quizPlay').hidden = true;
  $('quizSetup').hidden = true;
  $('quizResult').hidden = false;

  const total = q.questions.length;
  const score = q.score;
  const pct = Math.round((score / total) * 100);
  let emoji, msg;
  if (score === total) { emoji = '🏆'; msg = t('quiz.msg.perfect'); }
  else if (score >= Math.ceil(total * 0.7)) { emoji = '🎉'; msg = t('quiz.msg.great'); }
  else if (score >= Math.ceil(total * 0.4)) { emoji = '💪'; msg = t('quiz.msg.good'); }
  else { emoji = '🌱'; msg = t('quiz.msg.try'); }
  store.quizLast = { type: q.type, volId: q.volId, score, total, at: Date.now() };
  persist();

  const wrong = q.answers.filter((a) => !a.correct);
  const m = seasonMetaById[q.volId];
  $('quizResult').innerHTML = `
    <div class="result-card">
      <div class="result-emoji">${emoji}</div>
      <div class="result-score" id="resultScore">${score}<span> / ${total}</span></div>
      <div class="result-msg">${msg}</div>
      <div class="result-sub">${t('quiz.result.sub', { type: esc(quizTypeLabel(q.type)), vol: m.no, short: esc(seasonShort(m)), pct })}</div>
    </div>
    <div class="result-wrong">
      <div class="rw-title">${wrong.length ? esc(t('quiz.review.title', { n: wrong.length })) : esc(t('quiz.review.none'))}</div>
      ${wrong.map((w) => `
        <div class="rw-item">
          <div class="rw-word">${esc(w.ko)} <small>${esc(w.en)}</small></div>
          <div class="rw-ex">${esc(w.ex_ko)} · ${esc(w.ex_en)}</div>
        </div>`).join('')}
    </div>
    <div class="result-actions">
      <button class="ghost-btn" id="quizAgainBtn" type="button">${esc(t('quiz.again'))}</button>
      <button class="primary-btn" id="quizReviewBtn" type="button">${esc(wrong.length ? t('quiz.studyWrong') : t('quiz.goStudy'))}</button>
    </div>`;
  $('quizAgainBtn').addEventListener('click', () => startQuiz());
  $('quizReviewBtn').addEventListener('click', () => {
    const first = wrong.length ? wrong[0] : q.answers[0];
    if (!first) return;
    state.quiz = null;
    openStudy(q.volId, first.n);
  });
  window.scrollTo(0, 0);
}

/* ───────────── 탭바 / 전역 이벤트 ───────────── */
function onTab(tab) {
  if (tab === 'home') {
    showScreen('home'); setHash('home'); renderHome();
  } else if (tab === 'study') {
    const last = store.last || { volId: 'vol1', n: 1 };
    openStudy(last.volId || 'vol1', last.n == null ? null : last.n);
  } else if (tab === 'quiz') {
    state.quiz = null;
    showScreen('quiz'); setHash('quiz'); renderQuizSetup();
  } else if (tab === 'series') {
    showScreen('series'); setHash('series'); renderSeries();
  }
}

function bindStaticEvents() {
  document.querySelectorAll('.series-tab').forEach((b) => b.addEventListener('click', () => setSeriesTab(b.dataset.series)));
  document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => applyLang(b.dataset.lang)));
  $('openLifetimeBtn').addEventListener('click', openLifetime);
  $('homeLifetimeBanner').addEventListener('click', openLifetime);

  // 학습
  $('studyBackBtn').addEventListener('click', () => onTab('home'));
  $('openListBtn').addEventListener('click', openList);
  $('favBtn').addEventListener('click', (e) => { e.stopPropagation(); toggleFav(); });
  $('btnWord').addEventListener('click', () => playCardAudio('w'));
  $('btnEx').addEventListener('click', () => playCardAudio('e'));
  $('btnSpeed').addEventListener('click', cycleSpeed);
  $('btnAuto').addEventListener('click', toggleAuto);
  $('btnPrev').addEventListener('click', () => goTo(state.idx - 1, { auto: state.auto }));
  $('btnNext').addEventListener('click', () => goTo(state.idx + 1, { auto: state.auto }));
  $('btnDone').addEventListener('click', toggleDone);
  $('lockOpenBtn').addEventListener('click', (e) => { e.stopPropagation(); openLifetime(); });
  $('flashcard').addEventListener('click', () => {
    if (Date.now() < suppressClickUntil) return;
    const c = currentCard();
    if (!c) return;
    if (!isUnlocked(state.volId, c.n)) { openLifetime(); return; }
    playCardAudio('w');
  });

  // 적기 연습 (Write)
  $('openWriteBtn').addEventListener('click', () => openWrite());
  document.querySelectorAll('.write-tab').forEach((b) => b.addEventListener('click', () => {
    const m = b.dataset.wmode === 'type' ? 'type' : 'trace';
    if (state.writeMode === m) return;
    state.writeMode = m;
    renderWrite();
    if (m === 'type') focusWriteInput(60);
  }));
  $('traceUndoBtn').addEventListener('click', traceUndo);
  $('traceClearBtn').addEventListener('click', traceClear);
  document.querySelectorAll('.write-audio-btn').forEach((b) => b.addEventListener('click', writeAudio));
  $('writeForm').addEventListener('submit', (e) => { e.preventDefault(); writeCheck(); });
  $('writeRevealBtn').addEventListener('click', writeReveal);
  $('writeInput').addEventListener('input', () => {
    const inp = $('writeInput');
    inp.classList.remove('ng', 'ok');
    const fb = $('writeFeedback');
    fb.hidden = true;
    fb.className = 'write-feedback';
    fb.innerHTML = '';
  });
  $('writePrevBtn').addEventListener('click', () => writeGo(-1));
  $('writeNextBtn').addEventListener('click', () => writeGo(1));
  bindTraceCanvas();
  window.addEventListener('resize', () => {
    if (state.sheet === 'write' && state.writeMode !== 'type') setupTraceCanvas();
    if (state.screen === 'study' && state.season) fitStudyTitle();
  });

  // 퀴즈
  document.querySelectorAll('.quiz-type-card').forEach((el) => {
    el.addEventListener('click', () => { quizSetupState.type = el.dataset.qtype; renderQuizSetup(); });
  });
  $('startQuizBtn').addEventListener('click', startQuiz);
  $('quizQuitBtn').addEventListener('click', () => {
    stopAudio();
    state.quiz = null;
    showScreen('quiz'); renderQuizSetup(); setHash('quiz');
  });
  $('quizNextBtn').addEventListener('click', quizNext);

  // 탭바
  document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => onTab(t.dataset.tab)));

  // 시트
  $('sheetBackdrop').addEventListener('click', closeSheets);
  document.querySelectorAll('[data-close-sheet]').forEach((b) => b.addEventListener('click', closeSheets));
  $('toggleLifetimeBtn').addEventListener('click', toggleLifetime);
  $('comingNotifyBtn').addEventListener('click', toggleNotify);
  $('comingPassBtn').addEventListener('click', () => { closeSheets(); openLifetime(); });
  $('offlineSaveBtn').addEventListener('click', startOfflineSave);

  // 키보드
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.sheet) { closeSheets(); return; }
    if (state.sheet) return;
    if (state.screen === 'study') {
      if (e.key === 'ArrowLeft') goTo(state.idx - 1, { auto: state.auto });
      if (e.key === 'ArrowRight') goTo(state.idx + 1, { auto: state.auto });
    }
  });

  // 서비스워커 메시지 / 해시 라우팅
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', onSwMessage);
  window.addEventListener('hashchange', routeFromHash);
}

function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  const secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (!secure) return;
  navigator.serviceWorker.register('./sw.js', { scope: './' }).catch((e) => {
    console.warn('[Essential1000] SW register failed:', e && e.message ? e.message : e);
  });
}

/* ───────────── 부트 ───────────── */
async function init() {
  els.cardImg = $('cardImg');
  els.cardStage = $('cardStage');
  els.flashcard = $('flashcard');
  els.wordPanel = $('wordPanel');
  els.favBtn = $('favBtn');
  els.btnWord = $('btnWord');
  els.btnEx = $('btnEx');
  els.btnSpeed = $('btnSpeed');
  els.btnAuto = $('btnAuto');
  els.btnPrev = $('btnPrev');
  els.btnNext = $('btnNext');
  els.btnDone = $('btnDone');
  els.player = $('player');
  els.toast = $('toast');

  const res = await fetch('data/essential-1000.json');
  catalog = await res.json();
  for (const s of catalog.series) {
    seriesById[s.id] = s;
    for (const se of s.seasons) seasonMetaById[se.id] = se;
  }
  await loadPrecacheInfo();

  bindStaticEvents();
  bindSwipe();
  bindAudioEvents();

  if (store.last && seasonMetaById[store.last.volId] && seasonMetaById[store.last.volId].status !== 'coming') {
    state.volId = store.last.volId;
  }
  state.speed = normSpeed(store.speed);

  applyLang(lang);

  routeFromHash();
  registerSW();
  document.body.classList.add('ready');
}

window.__ESS = {
  get state() { return state; },
  get store() { return store; },
  get catalog() { return catalog; },
  get lang() { return lang; },
  setLang: (l) => applyLang(l),
  SPEEDS, cycleSpeed,
  isUnlocked, openStudy, openLifetime, toggleLifetime, goTo, toggleDone, toggleFav, startQuiz, answerQuiz,
  renderHome, renderSeries, quizSetupState,
  openWrite, writeCheck, writeReveal, writeGo, traceUndo, traceClear,
  get traceStrokes() { return traceStrokes; },
};

init().catch((e) => {
  window.__APP_ERRORS.push('init: ' + String(e && e.message ? e.message : e));
  console.error('init failed', e);
});
