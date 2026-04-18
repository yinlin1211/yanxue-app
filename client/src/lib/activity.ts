export const ACTIVITY_TYPES = [
  { key: "hiking", label: "徒步", emoji: "🥾", color: "tag-hiking" },
  { key: "climbing", label: "登山", emoji: "🧗", color: "tag-climbing" },
  { key: "camping", label: "露营", emoji: "⛺", color: "tag-camping" },
  { key: "cycling", label: "骑行", emoji: "🚴", color: "tag-cycling" },
  { key: "picnic", label: "野餐", emoji: "🧺", color: "tag-picnic" },
  { key: "swimming", label: "游泳", emoji: "🏊", color: "tag-swimming" },
  { key: "running", label: "跑步", emoji: "🏃", color: "tag-running" },
  { key: "nature", label: "自然探索", emoji: "🌿", color: "tag-nature" },
  { key: "museum", label: "博物馆", emoji: "🏛️", color: "tag-other" },
  { key: "park", label: "公园", emoji: "🌳", color: "tag-nature" },
  { key: "other", label: "其他", emoji: "🎯", color: "tag-other" },
];

export const MOOD_OPTIONS = [
  { key: "happy", label: "开心", emoji: "😊" },
  { key: "excited", label: "兴奋", emoji: "🤩" },
  { key: "peaceful", label: "平静", emoji: "😌" },
  { key: "tired", label: "疲惫", emoji: "😮‍💨" },
  { key: "proud", label: "自豪", emoji: "😤" },
];

export const WEATHER_OPTIONS = [
  { key: "sunny", label: "晴天", emoji: "☀️" },
  { key: "cloudy", label: "多云", emoji: "⛅" },
  { key: "rainy", label: "雨天", emoji: "🌧️" },
  { key: "windy", label: "大风", emoji: "💨" },
  { key: "snowy", label: "下雪", emoji: "❄️" },
];

export function getActivityInfo(key: string) {
  return ACTIVITY_TYPES.find((a) => a.key === key) ?? {
    key,
    label: key,
    emoji: "🎯",
    color: "tag-other",
  };
}

export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days === 1) return "昨天";
  if (days < 7) return `${days}天前`;
  if (days < 30) return `${Math.floor(days / 7)}周前`;
  return date.toLocaleDateString("zh-CN", { month: "long", day: "numeric" });
}

export function getDifficultyInfo(difficulty: string) {
  const map: Record<string, { label: string; color: string }> = {
    easy: { label: "简单", color: "text-green-600 bg-green-50" },
    medium: { label: "中等", color: "text-yellow-600 bg-yellow-50" },
    hard: { label: "困难", color: "text-red-600 bg-red-50" },
  };
  return map[difficulty] ?? { label: difficulty, color: "text-gray-600 bg-gray-50" };
}

export function getLevelInfo(totalCheckIns: number) {
  if (totalCheckIns < 5) return { level: 1, name: "小探险家", next: 5 };
  if (totalCheckIns < 20) return { level: 2, name: "探索者", next: 20 };
  if (totalCheckIns < 50) return { level: 3, name: "冒险家", next: 50 };
  if (totalCheckIns < 100) return { level: 4, name: "旅行达人", next: 100 };
  return { level: 5, name: "户外大师", next: Infinity };
}

export const SHOP_CATEGORIES = [
  { key: "all", label: "全部" },
  { key: "outdoor_gear", label: "户外装备" },
  { key: "experience_ticket", label: "体验券" },
  { key: "toy", label: "玩具" },
  { key: "book", label: "书籍" },
  { key: "digital", label: "数字" },
];
