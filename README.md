# 퇴직연금 DB·DC 비교 앱

DB와 DC 중 무엇이 유리한지 계산하고, DC 투자 구성과 증권사·디폴트옵션을 비교하는 앱이에요.
웹(PWA), Android, iOS가 같은 코드(`src/`)와 같은 데이터(`data/data.json`)를 씁니다.

```
data/data.json        공시 수치 (분기마다 여기만 고치면 됨)
src/index.html        앱 화면과 계산 로직
src/static/           아이콘, manifest, 서비스워커, 약관, 개인정보처리방침
scripts/build.mjs     검사 + www/ 생성 (데이터를 앱 안에도 넣어 오프라인 대비)
scripts/validate.mjs  data.json 형식·범위·갱신일 검사
assets/               스토어용 아이콘·스플래시 원본
store/listing-ko.md   스토어 등록 문구, 데이터 보안 양식 답변
docs/UPDATE.md        분기 데이터 갱신 체크리스트
.github/workflows/    자동 배포, 분기 갱신 알림
```

필요한 것: Node.js 22 이상. Android는 Android Studio, iOS는 Mac과 Xcode.

---

## 출시 순서

### 0단계. 출시 전에 직접 채울 것
- [ ] `src/static/terms.html`, `privacy.html`의 [운영자 이름], [연락 이메일], [출시일]
- [ ] 약관·면책 문구와 증권사 비교 화면을 **법률 전문가에게 검토** 받기 (투자자문·금융광고 해당 여부)
- [ ] `capacitor.config.json`의 `appId`(현재 `io.github.leehidecember.dbdc`)를 확정. 스토어에 올린 뒤에는 못 바꿔요

### 1단계. 웹 배포 + 데이터 서버 (GitHub Pages, 무료)
1. 이 폴더를 GitHub 저장소로 올리기
2. 저장소 Settings → Pages → Source를 **GitHub Actions**로
3. `main`에 push하면 `build-and-deploy`가 돌고 https://leehidecember.github.io/db-dc/ 에 앱이 올라가요
4. 휴대폰 브라우저로 열고 "홈 화면에 추가"하면 PWA로 설치돼요. 여기까지가 가장 빠른 1차 출시예요
5. `app.config.json`의 `dataUrl`은 이미 https://leehidecember.github.io/db-dc/data.json 으로 설정돼 있어요
   → 스토어 앱도 이 주소에서 최신 수치를 받아요. 공시 갱신 때 앱 재심사가 필요 없어요

### 2단계. Android (Google Play)
```bash
npm install
npm run cap:add        # android/, ios/ 폴더 생성 (처음 한 번)
npm run cap:icons      # assets/의 아이콘·스플래시를 각 플랫폼 크기로 생성
npm run android        # 빌드 후 Android Studio 열기
```
1. Android Studio → Build → Generate Signed App Bundle → `.aab` 만들기 (키스토어 파일은 잃어버리면 업데이트 불가, 따로 백업)
2. Play Console 개발자 계정 만들기 (등록비 25달러, 한 번)
3. 앱 만들기 → 스토어 등록정보에 `store/listing-ko.md` 내용, 스크린샷, 개인정보처리방침 URL(`…/privacy.html`)
4. 앱 콘텐츠: 데이터 보안 "수집 없음", 광고 없음, 금융 기능 질문에는 "금융 정보·계산기, 금융 거래 기능 없음"
5. **2023년 11월 이후 만든 개인 계정이면** 비공개 테스트에 테스터 12명이 14일 연속 참여해야 프로덕션 출시 신청이 돼요. 사업자(조직) 계정은 이 요건이 없어요
6. 프로덕션 출시 신청 → 검토 후 공개

### 3단계. iOS (App Store)
```bash
npm run ios            # Xcode 열기
```
1. Apple Developer Program 가입 (연 99달러)
2. Xcode에서 Signing 팀 선택 → Product → Archive → App Store Connect 업로드
3. App Store Connect에 설명·스크린샷·개인정보 라벨("데이터를 수집하지 않음")·개인정보처리방침 URL
4. 심사 메모에 "퇴직연금 비교 계산기, 금융 거래 없음, 오프라인 동작, 데이터는 공시 기반"이라고 적기
5. 주의: 애플은 웹사이트를 감싸기만 한 앱을 거절할 수 있어요(심사 지침 4.2). 이 앱은 오프라인 계산, 기기 저장, 하단 탭 등 앱 기능이 있지만, 거절되면 iOS는 PWA로 먼저 운영하는 것도 방법이에요

---

## 데이터 갱신 (분기마다)
- 매년 2·5·8·11월 28일에 GitHub가 "공시 데이터 갱신" 이슈를 자동으로 열어요 (`data-reminder.yml`)
- `docs/UPDATE.md` 체크리스트대로 `data/data.json`만 고치고 push → 검사 통과 시 자동 배포
- 통합연금포털은 아직 오픈API가 없어요(금감원이 도입 추진 중). 생기면 `scripts/`에 수집 스크립트를 붙여 이 단계를 자동화하면 돼요

## 개발
```bash
npm run serve          # http://localhost:8080
npm run check          # data.json만 검사
```
