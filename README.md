# BPaper

사진을 따뜻한 베이지 신문 이미지로 변환하는 정적 웹앱입니다.

## 주요 기능

- 사진 업로드 및 브라우저 내 처리
- Classic Daily / Korean Edition / Modern Note 3가지 레이아웃
- 인스타그램 4:5, 정사각형 1:1, 스토리 9:16
- 흑백 인쇄 효과, 밝기 및 종이 질감 조절
- PNG 저장
- 모바일 Web Share 지원
- 로그인 및 서버 업로드 없음

## GitHub에 올리기

ZIP 압축을 풀고 저장소 `bpaper`에 모든 파일을 업로드하세요.

## Vercel 배포

1. Vercel에서 **Add New → Project**
2. GitHub의 `bpaper` 저장소 선택
3. Framework Preset은 **Other**
4. Build Command는 비워 둡니다.
5. Output Directory도 비워 둡니다.
6. Deploy
7. Settings → Domains에서 `bpaper.creamcode.xyz` 추가

## DNS

Hosting.kr에서 다음 레코드를 사용합니다.

- Type: `CNAME`
- Host: `bpaper`
- Value: Vercel 도메인 설정 화면에 표시된 CNAME 값
- TTL: `180`

Vercel에서 고유 CNAME 값이 표시되면 `cname.vercel-dns.com` 대신 그 값을 우선 사용하세요.

## AdSense 넣기

`index.html`의 상단과 하단에 다음 주석이 있습니다.

```html
<!-- AdSense 코드는 README 안내에 따라 이 영역에 삽입하세요. -->
```

승인받은 AdSense 코드로 해당 부분을 교체하세요. `<head>`의 공통 스크립트도 함께 추가해야 합니다.

## 로컬 실행

파일을 직접 열어도 대부분 동작하지만, 브라우저 보안 정책 때문에 간단한 로컬 서버 사용을 권장합니다.

```bash
python -m http.server 8080
```

그 후 `http://localhost:8080` 접속.

## 개인정보

사진은 서버로 전송하지 않으며 브라우저 메모리에서만 처리됩니다.


## 이번 수정 내용
- 사진 색상 선택을 `컬러 / 흑백` 버튼 방식으로 변경했습니다.
- Google AdSense 게시자 코드 `ca-pub-5877272662464948`를 연결했습니다.
- 광고 슬롯 `8255719334`를 상단과 하단에 각각 배치했습니다.
- 로컬 파일 또는 Vercel 미리보기에서는 광고가 비어 보일 수 있으며, 승인된 도메인에서 실제 광고가 표시됩니다.
