// 기본 스케줄 데이터
let scheduleData = [
  { time: "07:00", activity: "기상", type: "기타" },
  { time: "08:00", activity: "아침", type: "식사" },
  { time: "09:00", activity: "오전학습", type: "학습" },
  { time: "12:00", activity: "점심", type: "식사" },
  { time: "13:00", activity: "자율학습", type: "학습" },
  { time: "15:00", activity: "영어학습", type: "학습" },
  { time: "18:00", activity: "자유시간", type: "휴식" },
  { time: "19:00", activity: "저녁", type: "식사" },
  { time: "20:00", activity: "TV시청", type: "휴식" },
  { time: "21:30", activity: "꿈나라~~~", type: "수면" },
];

// 활동 타입별 색상 (더 세련된 색상으로 업데이트)
const activityColors = {
  수면: "#6C5CE7",
  식사: "#00D2D3",
  학습: "#FDCB6E",
  휴식: "#FD79A8",
  운동: "#A29BFE",
  기타: "#FF7675",
};

// 활동 타입 자동 감지
function detectActivityType(activity) {
  const keywords = {
    수면: ["수면", "잠", "꿈나라", "취침", "기상"],
    식사: ["아침", "점심", "저녁", "식사", "밥", "간식"],
    학습: ["학습", "공부", "수업", "강의", "과제", "영어", "수학"],
    운동: ["운동", "체육", "산책", "조깅", "헬스", "요가"],
    휴식: ["휴식", "자유시간", "TV", "게임", "독서", "음악"],
  };

  for (const [type, words] of Object.entries(keywords)) {
    if (words.some((word) => activity.includes(word))) {
      return type;
    }
  }
  return "기타";
}

// 차트 그리기
function drawChart() {
  const canvas = document.getElementById("schedule-chart");
  const ctx = canvas.getContext("2d");

  // 캔버스 크기 설정
  const size = Math.min(canvas.offsetWidth, canvas.offsetHeight);
  canvas.width = size;
  canvas.height = size;

  const centerX = size / 2;
  const centerY = size / 2;
  const radius = size / 2 - 40;

  // 배경 클리어
  ctx.clearRect(0, 0, size, size);

  // 시간별 섹션 그리기
  const sortedSchedule = [...scheduleData].sort((a, b) => {
    const timeA = parseInt(a.time.replace(":", ""));
    const timeB = parseInt(b.time.replace(":", ""));
    return timeA - timeB;
  });

  for (let i = 0; i < sortedSchedule.length; i++) {
    const currentItem = sortedSchedule[i];
    const nextItem = sortedSchedule[(i + 1) % sortedSchedule.length];

    const startHour = parseFloat(
      currentItem.time.replace(":", ".").replace(".30", ".5")
    );
    const endHour = parseFloat(
      nextItem.time.replace(":", ".").replace(".30", ".5")
    );

    let duration;
    if (endHour > startHour) {
      duration = endHour - startHour;
    } else {
      duration = 24 - startHour + endHour;
    }

    const startAngle = (startHour / 24) * 2 * Math.PI - Math.PI / 2;
    const endAngle = startAngle + (duration / 24) * 2 * Math.PI;

    // 섹션 그리기 (그라데이션 효과 추가)
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.closePath();

    // 그라데이션 생성
    const gradient = ctx.createRadialGradient(
      centerX,
      centerY,
      0,
      centerX,
      centerY,
      radius
    );
    const baseColor = activityColors[currentItem.type] || "#FF7675";
    gradient.addColorStop(0, baseColor + "20"); // 투명도 추가
    gradient.addColorStop(1, baseColor);

    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.stroke();

    // 활동명 텍스트 그리기 (더 세련된 스타일)
    const midAngle = startAngle + (endAngle - startAngle) / 2;
    const textRadius = radius * 0.7;
    const textX = centerX + Math.cos(midAngle) * textRadius;
    const textY = centerY + Math.sin(midAngle) * textRadius;

    ctx.fillStyle = "#333";
    ctx.font = 'bold 14px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // 텍스트 그림자 효과
    ctx.shadowColor = "rgba(255, 255, 255, 0.8)";
    ctx.shadowBlur = 3;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;

    if (duration >= 1) {
      // 1시간 이상인 경우만 텍스트 표시
      ctx.fillText(currentItem.activity, textX, textY);
    }

    // 그림자 리셋
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }

  // 시간 눈금 그리기 (더 세련된 스타일)
  for (let hour = 0; hour < 24; hour++) {
    const angle = (hour / 24) * 2 * Math.PI - Math.PI / 2;
    const outerX = centerX + Math.cos(angle) * (radius + 25);
    const outerY = centerY + Math.sin(angle) * (radius + 25);

    ctx.fillStyle = "#667eea";
    ctx.font = 'bold 13px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const displayHour = hour === 0 ? "24시" : `${hour}시`;
    ctx.fillText(displayHour, outerX, outerY);

    // 시간 마커 점 그리기
    const markerX = centerX + Math.cos(angle) * (radius + 10);
    const markerY = centerY + Math.sin(angle) * (radius + 10);

    ctx.beginPath();
    ctx.arc(markerX, markerY, 2, 0, 2 * Math.PI);
    ctx.fillStyle = "#667eea";
    ctx.fill();
  }
}

// 스케줄 목록 업데이트
function updateScheduleList() {
  const listContainer = document.getElementById("schedule-list");
  listContainer.innerHTML = "";

  const sortedSchedule = [...scheduleData].sort((a, b) => {
    const timeA = parseInt(a.time.replace(":", ""));
    const timeB = parseInt(b.time.replace(":", ""));
    return timeA - timeB;
  });

  sortedSchedule.forEach((item, index) => {
    const itemDiv = document.createElement("div");
    itemDiv.className = "schedule-item";
    itemDiv.innerHTML = `
          <span class="schedule-time">${item.time}</span>
          <span class="schedule-activity">${item.activity}</span>
          <button class="btn btn-remove" onclick="removeScheduleItem(${index})">×</button>
      `;
    listContainer.appendChild(itemDiv);
  });
}

// 스케줄 항목 추가
function addScheduleItem() {
  const timeInput = document.getElementById("new-time");
  const activityInput = document.getElementById("new-activity");

  if (timeInput.value && activityInput.value) {
    const newItem = {
      time: timeInput.value,
      activity: activityInput.value,
      type: detectActivityType(activityInput.value),
    };

    scheduleData.push(newItem);

    timeInput.value = "";
    activityInput.value = "";

    updateScheduleList();
    drawChart();

    // 성공 피드백 애니메이션
    const addBtn = document.querySelector(".btn-add");
    addBtn.style.transform = "scale(1.2)";
    setTimeout(() => {
      addBtn.style.transform = "";
    }, 200);
  } else {
    // 에러 피드백 애니메이션
    const inputs = [timeInput, activityInput].filter((input) => !input.value);
    inputs.forEach((input) => {
      input.style.borderColor = "#FF7675";
      input.style.animation = "shake 0.5s ease-in-out";
      setTimeout(() => {
        input.style.borderColor = "#667eea";
        input.style.animation = "";
      }, 500);
    });
  }
}

// 스케줄 항목 삭제
function removeScheduleItem(index) {
  const sortedSchedule = [...scheduleData].sort((a, b) => {
    const timeA = parseInt(a.time.replace(":", ""));
    const timeB = parseInt(b.time.replace(":", ""));
    return timeA - timeB;
  });

  const itemToRemove = sortedSchedule[index];
  const originalIndex = scheduleData.findIndex(
    (item) =>
      item.time === itemToRemove.time && item.activity === itemToRemove.activity
  );

  if (originalIndex !== -1) {
    scheduleData.splice(originalIndex, 1);
    updateScheduleList();
    drawChart();
  }
}

// 탭 전환
function switchTab(tabName) {
  document
    .querySelectorAll(".tab")
    .forEach((tab) => tab.classList.remove("active"));
  document
    .querySelectorAll(".tab-content")
    .forEach((content) => content.classList.remove("active"));

  event.target.classList.add("active");
  document.getElementById(`${tabName}-tab`).classList.add("active");
}

// 스케줄 저장
function saveSchedule() {
  const dataStr = JSON.stringify(scheduleData, null, 2);
  const dataBlob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(dataBlob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "생활계획표.json";
  link.click();

  URL.revokeObjectURL(url);

  // 저장 완료 피드백
  const saveBtn = document.querySelector(".btn-save");
  const originalText = saveBtn.textContent;
  saveBtn.textContent = "저장 완료!";
  saveBtn.style.background =
    "linear-gradient(135deg, #28a745 0%, #20c997 100%)";
  saveBtn.style.color = "white";
  setTimeout(() => {
    saveBtn.textContent = originalText;
    saveBtn.style.background = "";
    saveBtn.style.color = "";
  }, 2000);
}

// 프린트
function printSchedule() {
  window.print();
}

// 일괄 입력 처리
function processBulkInput() {
  const textarea = document.querySelector("#bulk-tab textarea");
  const data = textarea.value.trim();

  if (!data) return;

  const lines = data.split("\n");
  const newItems = [];

  lines.forEach((line) => {
    const parts = line.split("\t");
    if (parts.length >= 2) {
      const time = parts[0].trim();
      const activity = parts[1].trim();

      // 시간 형식 검증
      if (time.match(/^\d{1,2}:\d{2}$/)) {
        newItems.push({
          time: time,
          activity: activity,
          type: detectActivityType(activity),
        });
      }
    }
  });

  if (newItems.length > 0) {
    scheduleData = newItems;
    updateScheduleList();
    drawChart();
    textarea.value = "";

    // 성공 메시지
    alert(`${newItems.length}개 항목이 추가되었습니다!`);
  } else {
    alert(
      "올바른 형식의 데이터가 없습니다. (시간\t활동 형식으로 입력해주세요)"
    );
  }
}

// 키보드 이벤트 처리
function setupEventListeners() {
  // Enter 키로 항목 추가
  document
    .getElementById("new-activity")
    .addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        addScheduleItem();
      }
    });

  // 시간 입력 필드 변경 감지
  document.getElementById("new-time").addEventListener("change", function () {
    this.style.color = "#333";
  });

  // 일괄 입력 버튼 이벤트
  document.addEventListener("DOMContentLoaded", function () {
    const bulkBtn = document.querySelector("#bulk-tab .btn-add");
    if (bulkBtn) {
      bulkBtn.addEventListener("click", processBulkInput);
    }
  });
}

// 애니메이션 효과를 위한 CSS 추가
function addAnimationStyles() {
  const style = document.createElement("style");
  style.textContent = `
      @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
      }
      
      @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
      }
      
      .chart-container {
          animation: pulse 4s ease-in-out infinite;
      }
      
      .schedule-item {
          animation: fadeInUp 0.5s ease-out forwards;
          opacity: 0;
          transform: translateY(20px);
      }
      
      @keyframes fadeInUp {
          to {
              opacity: 1;
              transform: translateY(0);
          }
      }
  `;
  document.head.appendChild(style);
}

// 창 크기 변경 시 차트 다시 그리기
window.addEventListener("resize", function () {
  setTimeout(drawChart, 100);
});

// 초기화
window.addEventListener("load", function () {
  addAnimationStyles();
  setupEventListeners();
  updateScheduleList();
  drawChart();

  // 차트 부드러운 로딩 애니메이션
  setTimeout(() => {
    document.querySelector(".chart-container").style.animation = "none";
  }, 3000);
});

// 로컬 스토리지 대신 세션 데이터 관리
function saveToSession() {
  try {
    // 메모리에서 관리 (로컬 스토리지 사용 불가)
    window.currentSchedule = JSON.stringify(scheduleData);
  } catch (e) {
    console.log("Session storage not available");
  }
}

// 자동 저장 (5초마다)
setInterval(saveToSession, 5000);
