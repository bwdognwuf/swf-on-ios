# Bug Reports & Regression Log

iOS WebKit(Safari 및 Standalone PWA) 환경에서 Ruffle 기반 SWF 테스트 플랫폼을 구동하면서 찾은 결함과 수정 및 회귀 테스트 결과를 기록

---

## BUG-001: body 전역 touch-action: none 선언으로 인한 모바일 드롭다운 터치 불가 현상

- 상태: Resolved (수정 및 회귀 테스트 완료)
- 심각도: Major
- 테스트 환경: iPhone (iOS 버전 기입) / Safari Tab & Standalone PWA
- 관련 커밋 해시: 369f978

### 재현 스텝
1. iPhone Safari 또는 홈 화면 추가(Standalone) 모드로 테스트 페이지에 접속한다.
2. 상단 테스트 SWF 선택 드롭다운(#swf-selector)을 손가락으로 터치한다.

### 기대 결과
- iOS 기본 셀렉트 피커(드롭다운 목록)가 열리며 다른 SWF 파일로 전환할 수 있어야 한다.

### 실제 결과
- 드롭다운을 터치해도 반응이 없으며 선택 목록이 열리지 않는다.

### 원인 추정
- 초기 레이아웃에서 모바일 화면 스크롤을 막기 위해 body 태그 전체에 touch-action: none 속성을 적용한 결과, 가상 패드 버튼뿐만 아니라 상단 select 요소의 기본 터치 제스처까지 브라우저가 차단함.

### 해결 및 회귀 테스트 결과
- 조치 내용: body 스타일에서 touch-action: none을 제거하고, 가상 패드 button 요소에만 개별적으로 touch-action: none을 유지하도록 CSS 범위 분리.
- 회귀 테스트: Safari Tab 및 Standalone PWA 양쪽에서 드롭다운 터치 시 정상적으로 SWF 목록이 열리고, 하단 가상 패드 연타 시에도 화면 줌/스크롤이 발생하지 않음을 확인 (Pass).

---

## BUG-002: 백그라운드 전환 및 화면 잠금 시 가상 패드 키 고착(Sticky Key) 위험

- 상태: Resolved (방어 로직 반영 및 회귀 테스트 완료)
- 심각도: Major
- 테스트 환경: iPhone (iOS 버전 기입) / Standalone PWA
- 관련 커밋 해시: 7d29bff


### 재현 스텝
1. 가상 패드의 ◀(ArrowLeft) 버튼을 손가락으로 누른 상태를 유지한다.
2. 버튼을 누른 상태에서 아이폰 하단 홈 바를 스와이프하여 앱을 백그라운드로 전환하거나 전원 버튼으로 화면을 잠근다.
3. 다시 테스트 화면으로 복귀한다.

### 기대 결과
- 앱 전환 또는 화면 잠금 시점에 모든 가상 키 입력이 자동으로 해제되어 Pressed Keys: None 상태로 초기화되어야 한다.

### 실제 결과
- 브라우저가 pointerup 이벤트를 수신하지 못해 activeKeys 상태와 Ruffle 내부 키 입력이 keydown 상태로 잔류할 위험이 확인됨.

### 원인 추정
- OS 레벨 인터럽트(앱 전환, 화면 잠금, 알림 팝업) 발생 시 터치 종료 이벤트(pointerup) 대신 시스템 포커스 이탈(visibilitychange / blur)이 먼저 발생함.

### 해결 및 회귀 테스트 결과
- 조치 내용: js/controller.js에 releaseAllKeys() 함수를 구현하고 document의 visibilitychange 및 window의 blur 이벤트 리스너를 연결하여 백그라운드 진입 시 잔류 키에 대한 keyup 이벤트를 일괄 디스패치하도록 수정.
- 회귀 테스트: 버튼 홀드 중 홈 화면 이동 및 화면 잠금 후 재진입 시 Pressed Keys: None으로 정상 초기화됨을 확인 (Pass).

---

## BUG-003: Ruffle 단위 테스트 SWF(sound.swf, key_input_location.swf) 실행 시 시각적·청각적 피드백 부재

- 상태: Known Limitation / Workaround Applied (테스트 케이스 보완 완료)
- 심각도: Minor
- 테스트 환경: iPhone (iOS 버전 기입) / Safari Tab & Standalone PWA, Windows Chrome
- 관련 커밋 해시: 96ce318

### 재현 스텝
1. 상단 드롭다운에서 sound.swf 또는 key_input_location.swf를 선택한다.
2. sound.swf 화면 터치 후 오디오 출력 여부를 확인하고, key_input_location.swf 상태에서 하단 가상 패드(◀/▶/A/B)를 누른다.

### 기대 결과
- sound.swf는 터치 후 반복 사운드가 들리고, key_input_location.swf는 키 입력 시 캔버스 화면에 반응이 출력되어야 한다.

### 실제 결과
- sound.swf는 빨간 사각형 1프레임만 렌더링되고 지속 사운드가 들리지 않으며, key_input_location.swf는 캔버스가 흰 화면으로만 유지된다.

### 원인 추정
- 해당 샘플들은 Ruffle 에뮬레이터의 CI 자동화 검증용 단위 테스트(Headless/Single-frame) 파일로 제작되어, 시각적 UI나 루프 오디오 없이 내부 trace 로그 및 1프레임 API 호출만 수행함.

### 해결 및 회귀 테스트 결과
- 조치 내용: 캔버스 출력이 없는 SWF에서도 가상 패드 이벤트 전달 및 멀티터치 동시 입력을 눈으로 검증할 수 있도록 js/controller.js에 실시간 키 상태 표시창(#key-debug-log)을 추가 구현.
- 회귀 테스트: 흰 화면 상태에서도 단일 키 입력(ArrowLeft 등) 및 멀티터치 동시 입력(ArrowLeft + z) 상태가 실시간으로 정확히 출력됨을 확인 (Pass).

