# 멀티 에이전트팀 하네스 엔지니어링 핸드북

언어: [English](README.md) | [한국어](README_ko.md) | [日本語](README_ja.md) | [Español](README_es.md)

**멀티 에이전트팀 하네스 엔지니어링 핸드북**은 AI 워크스페이스(AI Workspace) 구축과 운용을 위한 종합 교육 프로그램입니다. 
하네스 엔지니어링 기본 개념부터 시작하여 Claude Code, Claude Desktop App, Antigravity CLI, Antigravity Desktop 등 최신 AI 에이전트 도구 실습, 워크플로우 디자인 패턴, 기업 내 엔터프라이즈 운영 전략 비교, 그리고 `ai-workspace-standards`를 기반으로 커스텀 에이전트 variant를 직접 구축해 보는 실습 과정까지 폭넓게 다룹니다.

## 🌐 교육 프로그램 바로가기 (웹사이트)
👉 **[핸드북 교육 사이트 보기](https://5throck.github.io/multi-agent-harness-handbook/)**

## 💻 로컬 환경 설정
워크숍 설치 스크립트는 별도 저장소 [5throck/setup](https://github.com/5throck/setup)에서 관리됩니다. 이 저장소 안에 복사해 넣지 않고, 직접 clone해서 사용하세요.
```bash
git clone https://github.com/5throck/setup.git
cd setup
```
자세한 안내는 [설치 가이드](https://5throck.github.io/multi-agent-harness-handbook/setup/SETUP.html)를 참고하세요.

## 📚 커리큘럼 구성
- **선수 과정 브릿지** — [intro-to-ai-harness](https://5throck.github.io/intro-to-ai-harness/) 입문 과정을 이미 마친 독자를 위한 스킵 맵
- **1장 · 도입** — 왜 AI 에이전트 팀인가 & 현대적 AI 워크스페이스 패러다임
- **2장 · 하네스 엔지니어링** — 멀티 에이전트팀 핵심 개념과 오케스트레이션
- **3장 · 가드레일과 권한 모델** — 에이전트 안전망과 권한 제어
- **디자인 기초와 다국어 운영** — 접근성, 디자인 품질과 다국어 운영
- **6장 · 하네스 기반 멀티 에이전트 팀 활용** — 레퍼런스 및 Claude / Antigravity 실습
- **7장 · `ai-workspace-standards` 소개** — AI 워크스페이스 표준화체계
- **8장 · 기존 variant 활용** — 레퍼런스 패턴 및 실습
- **9장 · 기업 내 운영 전략 비교** — 도입 및 거버넌스 전략 분석
- **10장 · `ai-workspace-standards` 아키텍처 심화** — 배포·SSOT, 생애주기, AGENTS.md 심화, 고도화 로드맵
- **11장 · 워크플로우 디자인 패턴** — 멀티 에이전트 협업 패턴
- **12장 · L3 프로젝트 업그레이드** — 실전 프로젝트 에이전트 기능 확장
- **13장 · 신규 variant 생성 (Phase A)** — 커스텀 하네스 설계
- **14장 · 신규 variant 승격 (Phase B)** — 프로덕션 배포 및 검증
- **도메인 운영 모델** — 템플릿 거버넌스를 실무 절차로 연결
- **별첨 A–E** — 거버넌스 시행, 의사결정 체계, 스킬 그래프, Hermes Agents, 워크스페이스 아키텍처
- **16장 · 캡스톤** — 나만의 워크플로우 설계하기
- **공통 참고** — 도구 비교 (Claude Code / Claude Desktop App / Antigravity CLI / Antigravity)
- **FAQ** — 자주 나는 오류와 해결법
- **용어집** — 핸드북 전반에서 사용하는 핵심 용어 정리
- **워밍업 실습** — 테트리스에서 팩맨까지
- **강의 소개** — 학습 목표와 커리큘럼 구성
- **강의 진행 가이드** — 일자별 일정, 아젠다, 진행자 노트

## 🎯 대상 버전
- 예제는 핸드북에서 설명하는 환경을 기준으로 합니다. 도구 기능과 운영 규칙은 바뀔 수 있으므로 적용 전에 공식 문서와 현재 [`ai-workspace-standards`](https://github.com/5throck/ai-workspace-standards)를 확인하세요.

## 📜 License
- **핸드북 콘텐츠**: [CC BY-NC-SA 4.0](LICENSE) (저작자표시-비영리-동일조건변경허락 4.0 국제)
