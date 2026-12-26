document.addEventListener("DOMContentLoaded", () => {
    const controller = document.getElementById("controller");
    const buttons = controller ? controller.querySelectorAll("button") : [];

    // 1. QA 디버그용 상태 표시창 자동 생성 (버튼 아래에 현재 눌린 키 실시간 표시)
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

    // 현재 눌려 있는 키들을 추적하는 Set (멀티터치 동시 입력 확인용)
    const activeKeys = new Set();

    function updateDebugDisplay() {
        if (activeKeys.size === 0) {
            debugDisplay.textContent = "Pressed Keys: None";
            debugDisplay.style.color = "#a3b8cc";
        } else {
            debugDisplay.textContent = `Pressed Keys: ${Array.from(activeKeys).join(" + ")}`;
            debugDisplay.style.color = "#70c5ff";
        }
    }

    // 2. Ruffle 플레이어 및 브라우저 전체에 KeyboardEvent 전달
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

        // Ruffle 요소가 포커스를 잃지 않도록 포커스 유지 후 이벤트 전송
        if (player) {
            player.focus();
            player.dispatchEvent(new KeyboardEvent(type, eventInit));
        }
        window.dispatchEvent(new KeyboardEvent(type, eventInit));
        document.dispatchEvent(new KeyboardEvent(type, eventInit));
    }

    // 3. 각 가상 패드 버튼에 포인터(터치/마우스) 이벤트 바인딩
    buttons.forEach((btn) => {
        const key = btn.dataset.key;
        const code = btn.dataset.code;

        // 버튼을 눌렀을 때 (keydown)
        btn.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            // 멀티터치 시 손가락이 버튼 영역을 살짝 벗어나도 떼는 순간(pointerup)을 놓치지 않도록 캡처
            btn.setPointerCapture(e.pointerId);

            if (!activeKeys.has(key)) {
                activeKeys.add(key);
                btn.style.transform = "scale(0.94)";
                btn.style.background = "#4ea8de";
                dispatchKey("keydown", key, code);
                updateDebugDisplay();
            }
        });

        // 버튼에서 손가락/마우스를 뗐을 때 (keyup)
        const releaseKey = (e) => {
            if (btn.hasPointerCapture(e.pointerId)) {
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
});

