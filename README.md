# 공개 사이트 빌드와 게시 준비

`python3 tools/build_public_site.py --docs /Users/re1yun/aiw/petwidget-docs --out public-site`로 법무 공개 원본을 생성한다. 출시판은 PUSH·APPLE 켬, PAID 끔 확정본이다. `config.js`와 `waitlist.js`는 정적 파일이다.

게시 전 대표가 시행일을 정해 `{{RELEASE_DATE}}`를 출시 처리방침과 약관에서 모두 바꾸고 토큰이 남지 않았는지 확인한다. 법무 승인과 대표의 게시 확인이 필요하다. 공개 엔드포인트 설정과 Edge Function 배포 방식도 확인한다. 출시 기능이 법무 문서와 일치해야 한다. 네 보관 문서와 기존 동의서 경로, 출시 약관·처리방침·고객지원 경로의 응답을 확인한다.
