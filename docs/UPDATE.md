# 분기 데이터 갱신 체크리스트

공시는 분기가 끝나고 1~2개월 뒤에 나와요. `data/data.json` 한 파일만 고치면 웹과 앱에 모두 반영돼요.

## 1. 찾아볼 곳
- 금융감독원 통합연금포털 → 퇴직연금 → 비교공시: 사업자별 DC 원리금비보장 수익률(1·3·5·10년), 총비용부담률, 수수료금액
- 고용노동부 사전지정운용방법(디폴트옵션) 상품별 비교공시: 위험등급별 1년·3년 수익률
- 운용사 ETF 페이지: KODEX 200, TIGER 미국S&P500 상장 후 누적 수익률
- 올웨더·영구 포트폴리오: 기간별 연평균 수익률(달러 기준)

## 2. 고칠 곳 (`data/data.json`)
- [ ] `meta.updated` 오늘 날짜, `meta.disclosure` 예: "2026년 4분기 공시", `meta.version`, `meta.nextReview` 다음 갱신 예정일
- [ ] `safeRate` DC 원리금보장 평균 수익률과 기준
- [ ] `assets[].w` 기간별 연평균 수익률 ([기간(년), 연평균%, 설명], 기간이 짧은 순)
- [ ] `brokers.list[]` 각 증권사 `r`(공시 수익률 문구), `s`(기준 분기), `fee`(총비용부담률), `brokers.asOf`, `brokers.feeAsOf`
- [ ] `defaultOptions.grades` 등급별 상위 5개 `[증권사, 상품명, 1년%, 3년 누적% 또는 null]`, `defaultOptions.asOf`

## 3. 확인하고 올리기
```bash
npm run check     # 형식·범위 검사
npm run serve     # http://localhost:8080 에서 화면 확인
git commit -am "데이터: 2026년 4분기 공시 반영" && git push
```
push하면 GitHub Actions가 검사 후 자동 배포하고, 앱은 다음 실행 때 새 수치를 받아요.

## 원칙
- 확인한 수치만 넣고, 모르는 칸은 비워 두기(화면에 "확인 전"으로 표시)
- 순위·수익률 문구에는 반드시 기준 분기를 함께 적기
- "추천", "최고의 선택" 같은 권유 표현 쓰지 않기
