// null이면 실제 시각을 사용합니다. 테스트 예: "2026-12-12T10:20:00+09:00"
const TEST_NOW = null;

const festivalStart = new Date("2026-12-12T10:00:00+09:00").getTime();
const festivalEnd = new Date("2026-12-12T15:00:00+09:00").getTime();
const schedule = [
  { start: 0, end: 20, title: "개회(학생자치회 진행)", place: "체육관 2층 대강당(마소홀)" },
  { start: 20, end: 140, title: "1차 부스 운영", place: "4개 부스" },
  { start: 140, end: 190, title: "점심(급식)", place: "급식실" },
  { start: 190, end: 280, title: "2차 부스 운영", place: "4개 부스" },
  { start: 280, end: 300, title: "폐회·정리, 만족도 설문", place: "각 부스·교실" },
];
const statusText = document.getElementById("festival-status");
const countdown = document.getElementById("countdown");
const liveBanner = document.getElementById("live-banner");
const currentEvent = document.getElementById("current-event");
const timeFields = ["days", "hours", "minutes", "seconds"].map((id) => document.getElementById(id));
const testTimestamp = TEST_NOW === null ? null : new Date(TEST_NOW).getTime();

if (testTimestamp !== null && !Number.isFinite(testTimestamp)) {
  throw new Error("TEST_NOW에 시간대가 포함된 올바른 날짜를 입력해 주세요.");
}

function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}

const themeToggle = document.querySelector(".theme-toggle");
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const themeStorageKey = "maso-festival-theme";
let selectedTheme = null;

try {
  const storedTheme = window.localStorage.getItem(themeStorageKey);
  if (storedTheme === "light" || storedTheme === "dark") selectedTheme = storedTheme;
} catch (error) {
  console.warn("화면 모드 설정을 불러오지 못했습니다. 기기의 화면 모드를 사용합니다.", error);
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = theme;
  setText(document.getElementById("theme-icon"), isDark ? "☀" : "☾");
  setText(document.getElementById("theme-label"), isDark ? "라이트 모드" : "다크 모드");
  themeToggle.setAttribute("aria-label", `${isDark ? "라이트" : "다크"} 모드로 전환`);
  document.querySelector('meta[name="theme-color"]').content = isDark ? "#15111e" : "#eee7f7";
}

themeToggle.addEventListener("click", () => {
  selectedTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(selectedTheme);
  try {
    window.localStorage.setItem(themeStorageKey, selectedTheme);
  } catch (error) {
    console.warn("화면 모드를 저장하지 못했습니다. 이번 화면에서만 선택한 모드를 유지합니다.", error);
  }
});
systemTheme.addEventListener("change", (event) => {
  if (selectedTheme === null) applyTheme(event.matches ? "dark" : "light");
});
applyTheme(selectedTheme === null ? (systemTheme.matches ? "dark" : "light") : selectedTheme);

function updateFestival() {
  // 테스트 시각은 고정되어 새로고침 없이 해당 회차를 확인할 수 있습니다.
  const now = testTimestamp === null ? Date.now() : testTimestamp;
  const beforeStart = now < festivalStart;
  const inProgress = now >= festivalStart && now < festivalEnd;
  countdown.hidden = !beforeStart;
  liveBanner.hidden = !inProgress;
  setText(statusText, beforeStart ? "축제 시작까지" : inProgress ? "축제 진행 중" : "축제가 종료되었습니다");

  if (beforeStart) {
    const totalSeconds = Math.ceil((festivalStart - now) / 1000);
    const values = [
      Math.floor(totalSeconds / 86400),
      Math.floor((totalSeconds % 86400) / 3600),
      Math.floor((totalSeconds % 3600) / 60),
      totalSeconds % 60,
    ];
    values.forEach((value, index) => setText(timeFields[index], String(value).padStart(2, "0")));
  } else if (inProgress) {
    const minute = (now - festivalStart) / 60000;
    const event = schedule.find((item) => minute >= item.start && minute < item.end);
    setText(currentEvent, `지금 진행 중: ${event.title} (${event.place})`);
  }
}

const menuToggle = document.querySelector(".menu-toggle");
const navigationMenu = document.getElementById("navigation-menu");
const mobileLayout = window.matchMedia("(max-width: 767px)");

function setMenu(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.innerHTML = `<span aria-hidden="true">${open ? "×" : "☰"}</span> 메뉴 ${open ? "닫기" : "열기"}`;
  navigationMenu.hidden = mobileLayout.matches && !open;
}

menuToggle.addEventListener("click", () => {
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});
mobileLayout.addEventListener("change", () => setMenu(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileLayout.matches && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuToggle.focus();
  }
});
navigationMenu.addEventListener("click", (event) => {
  if (!event.target.closest("a")) return;
  if (mobileLayout.matches) {
    setMenu(false);
    menuToggle.focus();
  }
});
document.querySelectorAll("[data-coming-soon]").forEach((button) => {
  button.addEventListener("click", () => window.alert("준비중입니다."));
});

setMenu(false);
if (countdown) {
  updateFestival();
  window.setInterval(updateFestival, 1000);
}
