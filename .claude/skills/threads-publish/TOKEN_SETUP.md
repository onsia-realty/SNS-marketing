# Threads API 토큰 발급 가이드 (최초 1회)

참고 영상(투솔) 절차 그대로. 약 10분 소요.

## 1. 메타 개발자센터에서 앱 생성
1. https://developers.facebook.com → 우측 상단 **내 앱(My Apps)**
2. **앱 만들기** → 유형은 **테스트(또는 비즈니스)** → 다음
3. 사용 사례에서 **Threads API access** 선택 → 비즈니스 연결은 선택(없으면 건너뜀) → 앱 생성
4. 페이스북 로그인으로 진행

## 2. 테스트 사용자(스레드 계정) 연결
1. 앱 → **앱 역할(Roles)** → **역할** 또는 **Threads 테스터**에 **사람 추가**
2. 본인 **스레드 아이디**를 테스터로 추가 (상태: "대기 중")
3. 스레드 앱/웹 → 좌측 하단 **설정 → 계정 → 웹사이트 권한 → 초대** 에서 방금 앱 초대 **수락**
4. 개발자센터로 돌아와 새로고침 → 상태가 **연결됨** 으로 바뀜

## 3. 액세스 토큰 발급 (그래프 API 탐색기)
1. 개발자센터 → **도구 → 그래프 API 탐색기(Graph API Explorer)**
2. 좌측 상단 드롭다운을 **Facebook → Threads** 로 변경
3. **메타(앱)** 에서 방금 만든 앱 선택
4. **Generate Access Token(액세스 토큰 생성)** → 연결 화면 계속 진행 → 단기 토큰 발급됨 → **복사**

## 4. 앱 시크릿 + 사용자 ID 확보
- 앱 → **앱 설정 → 기본 설정** 에서 **앱 시크릿 코드** 표시 → 복사
- 사용자 ID: 그래프 API 탐색기에서 `GET /me?fields=id,username` 호출로 확인

## 5. .env 에 입력
`.env.example`을 복사해 `.env`를 만들고 채운다:
```
THREADS_APP_ID=...
THREADS_APP_SECRET=<앱 시크릿>
THREADS_USER_ID=<me의 id>
THREADS_ACCESS_TOKEN=<단기 토큰 — 다음 단계에서 장기로 교체됨>
```

## 6. 장기(60일) 토큰으로 교환
```bash
node lib/threads-client.js exchange-token <복사한 단기 토큰>
```
→ `.env`의 `THREADS_ACCESS_TOKEN`이 장기 토큰으로 자동 갱신되고 발급시각이 기록된다.

## 7. 연결 테스트
```bash
node lib/threads-client.js text "Threads API 첫 자동 발행 테스트입니다"
```
스레드 계정에 글이 올라오면 성공. 🎉

## ⚠️ 보안
- 토큰·앱시크릿은 `.env`에만. 영상/캡처/공유에 노출 금지.
- 노출되었다면 즉시 앱 시크릿 재발급 + 토큰 폐기.
