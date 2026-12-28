document.addEventListener("DOMContentLoaded", () => {
    const controller = document.getElementById("controller");
    const buttons = controller ? controller.querySelectorAll("button") : [];

    // 1. QA 디버그용 상태 표시창 생성
    const debugDisplay = document.createElement("div");
    debugDisplay.id = "key-debug-log";
    debugDisplay.style.marginTop = "15px";
    debugDisplay.style.padding = "10px";
    debugDisplay.style.fontSize = "14px";
    debugDisplay.style.color = "#a3b8cc";
    debugDisplay.style.background = "#1e2430";
    debugDisplay.style.borderRadius = "8px";
    debugDisplay.style.maxWidth = "700px";
    debugDisplay.style.margin = "15px auto 0";
    debugDisplay.textContent = "Pressed Keys: None";
    if (controller) {
        controller.after(debugDisplay);
    }

    // 현재 눌린 키(key -> code 매핑) 추적
    const activeKeys = new Map();

    function updateDebugDisplay() {
        if (activeKeys.size === 0) {
            debugDisplay.textContent = "Pressed Keys: None";
            debugDisplay.style.color = "#a3b8cc";
        } else {
            debugDisplay.textContent = `Pressed Keys: ${Array.from(activeKeys.keys()).join(" + ")}`;
            debugDisplay.style.color = "#70c5ff";
        }
    }

    // 2. Ruffle 및 브라우저 전역으로 KeyboardEvent 전송
    function dispatchKey(type, key, code) {
        const player = document.querySelector("ruffle-player");
        const keyCodeMap = {
            ArrowLeft: 37,
            ArrowRight: 39,
            ArrowUp: 38,
            ArrowDown: 40,
            z: 90,
            x: 88,
            " ": 32
        };

        const eventInit = {
            key: key,
            code: code,
            keyCode: keyCodeMap[key] || 0,
            which: keyCodeMap[key] || 0,
            bubbles: true,
            cancelable: true
        };

        if (player) {
            player.focus();
            player.dispatchEvent(new KeyboardEvent(type, eventInit));
        }
        window.dispatchEvent(new KeyboardEvent(type, eventInit));
        document.dispatchEvent(new KeyboardEvent(type, eventInit));
    }

    // 3. 모든 눌린 키 강제 초기화 (화면 잠금, 앱 전환, 인터럽트 발생 시 키 고착 방지)
    function releaseAllKeys() {
        if (activeKeys.size === 0) return;

        activeKeys.forEach((code, key) => {
            dispatchKey("keyup", key, code);
        });
        activeKeys.clear();

        buttons.forEach((btn) => {
            btn.style.transform = "scale(1)";
            btn.style.background = "#70c5ff";
        });

        updateDebugDisplay();
    }

    // 4. 각 버튼별 포인터 캡처 및 터치 간섭 차단 바인딩
    buttons.forEach((btn) => {
        const key = btn.dataset.key;
        const code = btn.dataset.code;

        // 길게 누를 때 iOS 컨텍스트 메뉴(돋보기/복사 팝업) 차단
        btn.addEventListener("contextmenu", (e) => e.preventDefault());

        // 더블탭 줌 차단
        btn.addEventListener("touchstart", (e) => {
            if (e.cancelable) e.preventDefault();
        }, { passive: false });

        // 눌렀을 때 (포인터 캡처 시작: 버튼 밖으로 손가락이 미끄러져도 입력 유지)
        btn.addEventListener("pointerdown", (e) => {
            if (e.cancelable) e.preventDefault();
            btn.setPointerCapture(e.pointerId);

            if (!activeKeys.has(key)) {
                activeKeys.set(key, code);
                btn.style.transform = "scale(0.94)";
                btn.style.background = "#4ea8de";
                dispatchKey("keydown", key, code);
                updateDebugDisplay();
            }
        });

        // 뗐을 때 또는 OS 제스처로 취소되었을 때
        const releaseKey = (e) => {
            if (e.pointerId !== undefined && btn.hasPointerCapture(e.pointerId)) {
                btn.releasePointerCapture(e.pointerId);
            }

            if (activeKeys.has(key)) {
                activeKeys.delete(key);
                btn.style.transform = "scale(1)";
                btn.style.background = "#70c5ff";
                dispatchKey("keyup", key, code);
                updateDebugDisplay();
            }
        };

        btn.addEventListener("pointerup", releaseKey);
        btn.addEventListener("pointercancel", releaseKey);
        btn.addEventListener("lostpointercapture", releaseKey);
    });

    // 5. 백그라운드 전환 / 화면 잠금 / 탭 이동 시 잔류 키 일괄 해제
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            releaseAllKeys();
        }
    });
    window.addEventListener("blur", releaseAllKeys);
});