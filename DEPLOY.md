# 배포 가이드 (GitHub → Render)

## 파이프라인 개요

```
git push origin master
      │
      ▼
GitHub Actions (.github/workflows/ci.yml)
  ├─ build  : JDK 27 + Gradle → ./gradlew build (컴파일 + 테스트)
  └─ docker : Dockerfile 이미지 빌드 검증
      │
      ▼ 모든 체크 success
Render (render.yaml · autoDeployTrigger: checksPass)
  → Dockerfile 빌드 → /actuator/health 통과 → 무중단 전환
```

체크가 하나라도 실패하면 Render는 배포를 시작하지 않는다.

## 구성 파일

| 파일 | 역할 |
| --- | --- |
| `.github/workflows/ci.yml` | push/PR 시 빌드·테스트·이미지 빌드 검증 |
| `.github/workflows/deploy.yml` | Actions 탭에서 수동 재배포 (Deploy Hook) |
| `render.yaml` | Render 서비스 정의 (Blueprint) |
| `Dockerfile` | 2단계 빌드 (JDK 27 빌드 → JRE 27 Alpine 실행) |
| `.dockerignore` | 이미지에서 제외할 파일 |
| `src/main/resources/application-prod.yaml` | 운영 프로파일 (캐시 on, devtools off) |

## 최초 설정 (1회)

1. **코드 푸시**

   ```powershell
   git add . ; git commit -m "Render 배포 CI/CD 구성" ; git push origin master
   ```

2. **Render Blueprint 생성**
   - [dashboard.render.com](https://dashboard.render.com) → **New +** → **Blueprint**
   - `Sungkyu118/tenniscourt` 저장소 선택 → `render.yaml` 자동 인식
   - 계획(plan)을 검토하고 **Apply**

3. **GitHub 저장소 설정 확인**
   - Settings → Actions → General → Workflow permissions: `Read repository contents` 이상

4. *(선택)* **수동 배포용 시크릿 등록**
   - Render 서비스 → Settings → **Deploy Hook** URL 복사
   - GitHub → Settings → Secrets and variables → Actions → New repository secret
   - 이름: `RENDER_DEPLOY_HOOK_URL`

## 배포 동작 방식

- **일상 배포**: `master`에 push → CI 통과 → Render 자동 배포
- **수동 재배포**: GitHub Actions 탭 → `Deploy to Render (수동)` → Run workflow
  (특정 커밋 SHA 입력 가능)
- **롤백**: Render 대시보드 → Deploys → 이전 배포의 **Rollback**

## 자주 바꾸는 설정

`render.yaml`에서:

| 항목 | 값 |
| --- | --- |
| `autoDeployTrigger` | `checksPass`(현재) / `commit`(즉시) / `off`(수동만) |
| `plan` | `free`(현재) / `starter` 등 |
| `region` | `singapore`(현재) / `oregon` / `frankfurt` ... — **생성 후 변경 불가** |

환경 변수 추가는 `render.yaml`의 `envVars`에 작성한다.
비밀값은 값을 적지 말고 `sync: false`로 두고 Render 대시보드에서 입력한다.

```yaml
      - key: DB_PASSWORD
        sync: false
```

## 참고

- `free` 플랜은 15분간 요청이 없으면 슬립되며, 첫 요청 시 콜드 스타트가 발생한다.
- `region`, 서비스 `type`, `runtime`은 생성 후 변경할 수 없다.
- 헬스 체크 엔드포인트는 `/actuator/health`이며 `health` 엔드포인트만 외부에 노출된다.
