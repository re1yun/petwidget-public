# public-site — GitHub Pages 게시용 정적 파일

`petwidget-docs/finance` 의 처리방침·약관·동의서를 `tools/build_public_site.py` 로 변환한 결과다. **손으로 고치지 말고 원본을 고친 뒤 다시 만든다.**

```
python3 tools/build_public_site.py --docs ../petwidget-docs --out public-site
```

- 각 페이지 맨 위에 문서 버전과 원본 커밋이 적힌다. 현재: 처리방침 v0.6.8, 약관 v0.3.4, TestFlight 동의서 v0.3.5 (앱의 `AppConfig` 문서 버전 상수와 같아야 한다).
- 제외: 원본 맨 위 '초안' 인용 블록, 약관의 '검토 메모', 동의서의 카톡 반말 요약.
- 공개 전에 원본에서 해결해야 할 것: `[ ]` 빈칸(운영자 성명·문의 메일), `(추정)`, `[개발 확인]`, 시행일, 변호사 검토.

## 배포 순서 (아직 하지 않음 — 저장소 생성·Pages 설정은 대표 확인 뒤)
1. 대표 계정으로 공개 저장소를 만든다(이름 예: `petwidget-public`).
2. `public-site/` 안의 파일을 저장소 루트로 올린다.
3. Settings → Pages → Branch `main` / root 로 켠다.
4. 게시 URL(`https://<계정>.github.io/<저장소>/`)이 열리는지 시크릿 창에서 확인(반영 최대 10분).
5. 앱 `Shared/AppConfig.swift` 의 `publicSiteBase`(지금 `https://re1yun.github.io/petwidget-public` 자리표시)를 실제 URL 로 바꾼다.
- 상업 서비스 호스팅이 아닌 법적 문서 게시 용도로 보지만(추정), 출시 때 도메인·호스팅을 다시 정한다.
