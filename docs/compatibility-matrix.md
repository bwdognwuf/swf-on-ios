# iOS Real-Device Compatibility Matrix

## 1. 테스트 환경 (Test Environment)
- Device: iPhone 14 Plus
- OS / Engine: iOS 26.6.1 / Apple WebKit
- Execution Modes:
  1. Safari Tab: 일반 모바일 Safari 브라우저 탭 접속 (https://github.io)
  2. Standalone PWA: Safari '홈 화면에 추가'를 통한 전체 화면 앱 실행
- Emulator: Ruffle WebAssembly Build (Self-hosted, letterbox: "on", unmuteOverlay: "visible")



## 2. 호환성 검증 결과 (Compatibility Matrix)

| 테스트 대상 SWF | 실행 모드 | 최초 로딩 성공 | 첫 터치 오디오 언락 | 가상 패드 단일 입력 (◀/▶/A/B) | 동시 입력 / 멀티터치 유지 | 가로·세로 회전 레이아웃 | 비고 및 관찰 내용 |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| sound.swf (AVM1 / 오디오 호출) | Safari Tab | ✅ Pass | ⚠️ Partial | ✅ Pass | ✅ Pass | ✅ Pass | 빨간 사각형 1프레임 정상 출력. 단위 테스트 특성상 루프 오디오가 없어 시각적 출력 및 Ruffle 에러 미발생으로 로드 검증 |
| sound.swf (AVM1 / 오디오 호출) | Standalone PWA | ✅ Pass | ⚠️ Partial | ✅ Pass | ✅ Pass | ✅ Pass | 주소창 없는 전체 화면에서 정상 구동. 오디오 컨텍스트 에러 없음 |
| button_hittest.swf (AVM1 / 터치 좌표) | Safari Tab | ✅ Pass | ✅ Pass | ✅ Pass | ✅ Pass | ✅ Pass | 도형 렌더링 및 캔버스 직접 터치 좌표(hitTest) 밀림 없이 정상 반응. 터치 확인 - 클릭 후 자체 팝업 메뉴로 확인 |
| button_hittest.swf (AVM1 / 터치 좌표) | Standalone PWA | ✅ Pass | ✅ Pass | ✅ Pass | ✅ Pass | ✅ Pass | 레터박스 비율 유지 상태에서 터치 좌표 및 하단 가상 패드 정상 동작 |
| key_input_location.swf (AVM2 / 키 이벤트) | Safari Tab | ✅ Pass | N/A | ✅ Pass | ✅ Pass | ✅ Pass | Headless 단위 테스트 SWF 특성상 캔버스는 흰 화면 유지. 하단 Pressed Keys 로그로 키 전달 및 멀티터치(+) 검증 |
| key_input_location.swf (AVM2 / 키 이벤트) | Standalone PWA | ✅ Pass | N/A | ✅ Pass | ✅ Pass | ✅ Pass | setPointerCapture 적용으로 버튼 슬라이드 해제 시 Sticky Key(무한 입력) 미발생 확인 |

---

## 3. 항목별 상세 검증 기준 및 발견 사항

1. 최초 로딩 성공 여부
   - Ruffle .wasm 초기화 및 ./assets/*.swf 파일 로드 시 에러(Fetch/Parse Error) 없이 캔버스가 정상 렌더링되는지 확인.
2. 첫 터치 시 오디오 언락
   - iOS WebKit 자동 재생 차단 정책에 따라 첫 사용자 인터랙션 후 오디오 컨텍스트가 활성화되는지 확인. (sound.swf는 단일 프레임 호출 샘플. 루프 오디오 샘플 추가 시 재검증)
3. 가상 패드(◀/▶/A/B) 단일 입력 반응
   - 버튼 터치 시 ArrowLeft, ArrowRight, z, x 매핑 및 player.focus() 유지 여부 확인.
4. 동시 입력 / 멀티터치 유지
   - 두 손가락 동시 터치 시 Pressed Keys: ArrowLeft + z 형태로 동시 인식되며, 버튼 영역 밖으로 슬라이드 후 떼어도 키가 정상 해제되는지 확인.
5. 가로·세로 회전 시 레이아웃 깨짐
   - 세로(Portrait) ↔ 가로(Landscape) 전환 시 4:3 게임 화면, 드롭다운, 하단 가상 패드의 겹침 또는 잘림 여부 확인. -> 문제 없음
  
