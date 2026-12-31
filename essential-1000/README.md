# Essential 1,000 — K-단어 스티커 카드 (Free PWA)

매일 쓰는 한국어 1,000단어를 카드와 SunHi 발음으로 배우는 무료 웹앱(PWA)입니다.
**바로 열기 → https://jinwon1063-gif.github.io/wona-essential-1000/**

## 구성

- 10시즌 × 100단어 = **1,000단어** (카드 이미지 1,000장)
- 단어·예문 발음 **2,000 MP3**
- 플래시카드 학습 · 미니 퀴즈(뜻 맞추기 / 발음 듣고 맞추기) · 즐겨찾기 · 외웠어요
- 오프라인 전체 저장 (Service Worker · `PRECACHE_VERSION = ess1000-v1.1.0`)

## 폰에 설치

- **Android Chrome**: 주소창 메뉴 → "홈 화면에 추가" / "앱 설치"
- **iPhone Safari**: 공유 → "홈 화면에 추가"

## 폴더

```
index.html · styles.css · app.js      앱 셸 (바닐라 JS, 빌드 없음)
manifest.json · sw.js                 PWA 설치·오프라인 캐시
precache-manifest.js                  precache 목록 (앱 셸 19 + 자산 3,000)
data/                                 카탈로그·시즌별 단어 JSON
assets/cards/vol1..10/001~100.webp    카드 이미지 1,000장
assets/audio/vol1..10/w_N · e_N.mp3   단어·예문 발음 2,000개
fonts/ · icons/ · privacy.html
```

정적 사이트입니다. 별도 서버·빌드 없이 GitHub Pages로 그대로 서빙됩니다.
