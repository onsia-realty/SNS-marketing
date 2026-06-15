# SNS 마케팅 자동화 프로그램 — 구현 계획

## Context (왜 만드는가)

부동산 구인구직 사이트(onsia-Job)를 운영 중이며, 이제 **20~30대 대상 SNS로 구인구직을 홍보**하는 전용 프로그램이 필요하다. 영상·미래가치 콘텐츠로 인재를 모으는 것이 목표다(레퍼런스: vesplus 스레드 + inpock link-in-bio + 한신그룹 유튜브).

참고한 3개 한국 유튜브 영상(투솔/AI투솔, 신박한 AI탐험)이 공통적으로 증명한 방향:
**별도 웹앱을 새로 코딩하기보다 "Claude Code 기반 마케팅 에이전트 + 모듈형 스킬" 구조가 가장 빠르고 강력**하다. 이는 사용자의 확정 선택과 100% 부합한다.

### 확정 사항 (사용자 결정)
- **목적**: 내부 운영 도구 (우리 사업용)
- **MVP 플랫폼**: Threads · Instagram 릴스 · TikTok · 랜딩+구글애즈 GDN
- **콘텐츠 자동화 수준**: AI 글 생성 + **사람 승인**(검토 게이트 필수)
- **자동화 방식**: **공식 API만** 사용
- **구축 형태**: **Claude Code 스킬 기반**(영상 방식)
- **스케줄링**: **`/loop` 슬래시 커맨드**

### 범위 제외 (Out of Scope)
- **카카오톡 단체채팅 운영**: 공식 API 없음 → ToS 위반·계정정지 위험. (합법 대안인 카카오 채널 친구톡/알림톡은 onsia-Job의 Solapi로 추후 별도 검토)
- **영상 자동 합성(TTS+이미지)**: 릴스/틱톡 영상은 직접 제작·업로드. 시스템은 캡션·스크립트 생성 + 예약 + API 발행만 담당.

---

## 아키텍처 — 폴더 구조

영상 1의 "AIOS(나만의 AI 운영체제)" 패턴을 채택. `D:\claude\sns-marketing\` 루트에 구성:

```
sns-marketing/
├── CLAUDE.md                 # ★에이전트 운영 지침 (페르소나/어투/워크플로우/승인규칙)
├── .env / .env.example       # API 키 (Threads, Gemini, Google Ads) — .env는 gitignore
├── .gitignore                # .env, output/, *.token 제외
├── context/                  # 브랜드·타깃·메시지 가이드 (콘텐츠 품질의 핵심)
│   ├── brand.md              # 부동산 구인구직 사업 소개·강점
│   ├── audience.md           # 20~30대 페르소나·동기·미래가치 메시지
│   └── voice.md              # 어투/톤/금지표현
├── inbox/                    # 소스 입력 (유튜브 링크, 뉴스, 공고 원문)
├── drafts/                   # AI 생성 초안 ★사람 승인 대기
├── approved/                 # 승인된 콘텐츠 (발행 큐)
├── output/                   # 발행 결과물 (카드뉴스 PNG, 캡션, 로그)
├── templates/                # 카드뉴스 HTML/CSS, 글 템플릿
├── logs/                     # 발행 이력·지표 (JSON)
├── lib/                      # Node.js API 클라이언트
│   └── threads-client.js     # Phase 1
└── .claude/
    ├── agents/marketing-agent.md   # 통합 마케팅 에이전트(허브)
    └── skills/
        ├── content-draft/    # Phase 1: 미래가치 글 초안 생성
        ├── threads-publish/  # Phase 1: 스레드 발행 + 리플라이 체인
        ├── card-news/        # Phase 2: 소스→Gemini 요약→6장 PNG
        ├── instagram-reels/  # Phase 3: 릴스 캡션+발행
        ├── tiktok-publish/   # Phase 3: 틱톡 발행
        └── landing-gdn/      # Phase 4: 랜딩페이지+GDN
```

**핵심 데이터 흐름 (승인 게이트):**
`inbox/ 또는 주제 → [content-draft 스킬] → drafts/ → 사람 검토·승인 → approved/ → [platform-publish 스킬] → 발행 + logs/`

---

## 단계별 구현 (vertical slice 우선)

사용자는 4개 플랫폼 전부를 원하지만, **하나를 끝까지 동작시키고 확장**하는 것이 안전하다. 영상 3이 증명한 가장 검증된 경로인 **Threads를 Phase 1 수직 슬라이스**로 먼저 완성한다.

### Phase 0 — 스캐폴딩
- 위 폴더 구조 생성, `CLAUDE.md` 작성(에이전트 운영체제 정의: 페르소나=부동산 구인구직 마케터, 워크플로우=플랜모드 우선·초안은 drafts/에만·승인 전 발행 금지)
- `context/` 3개 문서 작성(brand/audience/voice) — **콘텐츠 품질의 핵심**
- `.env.example`, `.gitignore` 작성

### Phase 1 — Threads 수직 슬라이스 ★MVP 핵심
1. **`content-draft` 스킬**: 주제/소스 → `context/` 참고하여 미래가치 구인구직 글 초안 N개 생성 → `drafts/`에 저장. (Claude opus 사용, 영상2의 "평가기준 제시·A테스트" 노하우 반영)
2. **승인 게이트**: 사람이 `drafts/` 검토 → 수정 → `approved/`로 이동(수동 또는 간단한 승인 명령).
3. **Threads API 연동** (영상 3 절차 그대로):
   - 메타 개발자센터 → 앱 생성(Threads API access) → 테스트 사용자 추가 → 스레드 계정에서 웹사이트 권한 수락 → 그래프 API 탐색기에서 액세스 토큰 발급 → 앱 시크릿 확보 → **장기 토큰(60일) 변환**
   - `lib/threads-client.js`(Node.js): 토큰 관리, 단일 발행, **리플라이 체인**(메인글 밑 댓글 줄줄이)
4. **`threads-publish` 스킬**: `approved/` 큐에서 꺼내 발행 → 결과 `logs/`.
5. **`/loop` 자동화**: `/loop 1h threads-publish` 식으로 N분/시간/일 간격 발행. (PC·Claude Code 켜둔 상태 필요 — 영상1 절전모드 방지 주의)

### Phase 2 — 카드뉴스 (영상 2 패턴)
- **`card-news` 스킬**: `inbox/` 유튜브 링크/뉴스 → **Gemini 3 Flash 요약** → `templates/`의 HTML/CSS로 **6장 카드 → PNG** 렌더(`output/`).
- 디자인 품질: **레퍼런스 이미지(인스타 캡처) 입력 + Noto Sans KR + Glassmorphism** 등 용어 활용(영상2). 카드뉴스도 발행 전 사람 승인.

### Phase 3 — Instagram 릴스 + TikTok
- 영상은 직접 업로드. 스킬은 **AI 캡션·해시태그·후킹 문구 생성 + 예약 + 공식 API 발행**.
- **Instagram**: Graph API(비즈니스/크리에이터 계정 필요), 릴스 컨테이너 생성→발행.
- **TikTok**: Content Posting API(앱 심사·승인 필요 — 리드타임 존재).
- ⚠️ 리스크: 두 플랫폼 모두 비즈니스 계정 전환·앱 심사 선행 필요. Phase 3 착수 전 계정/심사 준비.

### Phase 4 — 랜딩페이지 + 구글애즈 GDN
- inpock 같은 **link-in-bio 랜딩페이지**(간단 정적 페이지 또는 Next.js) + UTM 추적.
- **Google Ads API**로 GDN 캠페인 생성·집행·지표 수집. (별도 승인·결제수단 필요)

---

## 핵심 파일 (생성 대상)
- `D:\claude\sns-marketing\CLAUDE.md` — 에이전트 운영 지침 (영상1·2가 가장 강조)
- `D:\claude\sns-marketing\context\{brand,audience,voice}.md`
- `D:\claude\sns-marketing\.claude\skills\content-draft\SKILL.md`
- `D:\claude\sns-marketing\.claude\skills\threads-publish\SKILL.md`
- `D:\claude\sns-marketing\lib\threads-client.js`
- `D:\claude\sns-marketing\.env.example`, `.gitignore`

## 재사용 자산
- **RealEstateBrainwave**(`ai-brainstorming-scheduler/`): Claude SDK 연동, (필요시) node-cron 패턴 → `/loop` 대체로 Phase 1엔 불필요하나 대시보드 확장 시 참고.
- **onsia-Job**: Gemini 키·Solapi(카카오 친구톡 합법 대안) 연동 패턴, 공고 데이터 소스.

## 보안 (영상 3 강조)
- 모든 토큰·시크릿은 `.env`에만, `.gitignore` 필수. 배포·공유 시 노출 금지.
- 장기 토큰 만료(60일) 갱신 루틴 문서화.

---

## 검증 (Verification)
1. **Phase 0**: 폴더·CLAUDE.md·context 생성 확인. Claude Code에서 에이전트가 지침을 읽고 페르소나대로 응답하는지 확인.
2. **content-draft**: 샘플 주제로 실행 → `drafts/`에 미래가치 글 초안 N개 생성, 어투/금지표현 준수 확인.
3. **Threads 발행**: **테스트 스레드 계정**으로 단일 발행 + 리플라이 체인 1건 실제 게시 성공 확인(영상3의 "첫 자동 발행 테스트"와 동일).
4. **/loop**: 짧은 간격(예: 5분)으로 `approved/` 큐 1~2건 자동 발행되는지 관찰 후 정지.
5. **card-news**(Phase 2): 유튜브 링크 1건 → 6장 PNG가 `output/`에 생성, 레퍼런스 반영 디자인 확인.

## 정리(cleanup)
- 영상 분석용 임시 파일 삭제: `D:\claude\sns-marketing\.watch\` (다운로드 영상 ~66MB·프레임·자막). 구현 시작 시 제거.
