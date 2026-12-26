# kerygma Supabase · Render 배포

## Supabase 테이블

기존 코드는 `public.manna`를 사용합니다. 컬럼: `id`, `user_id`, `question`, `answer`, `model`, `created_at`.
이 테이블에는 대화와 서버에 저장한 묵상이 들어갑니다. 개인 기기 내 노트는 자동으로 일괄 업로드하지 않습니다.

Supabase SQL Editor에서 `sql/001_manna_server_access.sql`을 실행합니다.
기존 행은 유지하며, 테이블이 없으면 만들고 인덱스와 RLS를 설정합니다.
브라우저 역할의 직접 접근을 차단하고 서버의 service_role만 허용합니다.
기존 외부 앱도 같은 manna를 쓰는 경우 권한 변경 영향을 먼저 확인하세요.

## Render

현재 배포 대상은 기존 무료 서비스 `kerygma-1`입니다.
주소: https://kerygma-1.onrender.com
대시보드: https://dashboard.render.com/web/srv-dcn9l2ks728c73dlhqq0
동일한 저장소의 `main` 변경은 Render 자동 배포를 시작합니다.
로컬 관리용 접근 코드는 Git에서 제외된 `.env.render`의 `API_ADMIN_TOKEN`에 보관합니다.

GitHub 저장소 `https://github.com/yuhyun5017/kerygma`의 `render.yaml`을 Blueprint로 배포합니다.
Python Web Service이며 무료 인스턴스 설정입니다. 유료 리소스는 정의하지 않았습니다.

- Build: `pip install -r requirements.txt`
- Start: `uvicorn src.app.app:app --host 0.0.0.0 --port $PORT`
- Health: `/api/health`
- 환경변수: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `LOGOS_API_KEY`
- `API_ADMIN_TOKEN`은 Render가 생성합니다. 서버 관리용 접근 코드이며 Supabase 키와 다릅니다.
- AI는 선택 사항입니다. OpenAI 또는 Gemini의 키와 모델 ID를 Render 환경변수로 함께 추가합니다.

실제 키는 로컬 `.env`와 Render 비밀 환경변수에만 둡니다. GitHub, 문서, 채팅에 붙여 넣지 않습니다.
Render 환경변수의 `API_ADMIN_TOKEN`을 확인해 사이트 설정의 ‘서버 관리용 접근 코드’에 입력합니다.
접근 코드는 탭의 sessionStorage에만 저장되며 기록·서버 AI 요청 시 서버로 전송됩니다.
이 코드는 관리자용으로 공유 기록 전체를 다룰 수 있으므로 일반 방문자에게 배포하지 않습니다.
여러 사용자의 개인 클라우드 저장소로 확장하려면 사용자 로그인과 사용자별 권한이 추가로 필요합니다.

## 배포 확인

배포 후 `/api/health`의 `status: ok`, `web_dir_ready: true`, `supabase_configured: true`,
`private_api_auth_required: true`를 확인합니다. Supabase configured는 환경변수 유무이며 실제 연결 검사는 아닙니다.
접근 코드 없는 `/api/manna` 요청은 401이어야 합니다.
사이트 첫 화면, 지구 이미지, SNS 로고, 임의 성경 본문과 묵상 저장을 확인합니다.

개역개정의 PC 로컬 파일 경로는 Render에 존재하지 않으므로 서버에서는 Logos API 연결이 필요합니다.
개인 PC용 바이블렉스 실행은 로컬에서만 동작합니다. 브라우저에만 저장된 노트는 새 배포 도메인으로 자동 이전되지 않습니다.

공식 문서: https://render.com/docs/deploy-fastapi · https://render.com/docs/blueprint-spec
Supabase 접근 정책: https://supabase.com/docs/guides/database/postgres/row-level-security
