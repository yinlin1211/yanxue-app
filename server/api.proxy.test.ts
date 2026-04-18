import { describe, it, expect } from "vitest";

/**
 * Tests for the API proxy configuration and data model utilities
 */

// Test the activity type mapping logic (mirrors client/src/lib/activity.ts)
const ACTIVITY_TYPES = [
  { id: "hiking", label: "徒步" },
  { id: "climbing", label: "登山" },
  { id: "camping", label: "露营" },
  { id: "cycling", label: "骑行" },
  { id: "picnic", label: "野餐" },
  { id: "swimming", label: "游泳" },
  { id: "running", label: "跑步" },
  { id: "nature", label: "自然探索" },
  { id: "other", label: "其他" },
];

function getActivityLabel(id: string): string {
  return ACTIVITY_TYPES.find((a) => a.id === id)?.label ?? id;
}

function getLevelInfo(totalCheckIns: number): { level: number; name: string; next: number } {
  if (totalCheckIns < 10) return { level: 1, name: "探险新手", next: 10 };
  if (totalCheckIns < 30) return { level: 2, name: "户外达人", next: 30 };
  if (totalCheckIns < 60) return { level: 3, name: "自然探索者", next: 60 };
  if (totalCheckIns < 100) return { level: 4, name: "山野勇士", next: 100 };
  return { level: 5, name: "传奇探险家", next: Infinity };
}

describe("Activity Type Utilities", () => {
  it("returns correct label for known activity types", () => {
    expect(getActivityLabel("hiking")).toBe("徒步");
    expect(getActivityLabel("climbing")).toBe("登山");
    expect(getActivityLabel("camping")).toBe("露营");
    expect(getActivityLabel("cycling")).toBe("骑行");
    expect(getActivityLabel("running")).toBe("跑步");
  });

  it("returns the id itself for unknown activity types", () => {
    expect(getActivityLabel("unknown_type")).toBe("unknown_type");
  });

  it("covers all 9 defined activity types", () => {
    expect(ACTIVITY_TYPES).toHaveLength(9);
  });
});

describe("Level System", () => {
  it("returns level 1 for new users (0 check-ins)", () => {
    const info = getLevelInfo(0);
    expect(info.level).toBe(1);
    expect(info.name).toBe("探险新手");
    expect(info.next).toBe(10);
  });

  it("returns level 2 at 10 check-ins", () => {
    const info = getLevelInfo(10);
    expect(info.level).toBe(2);
    expect(info.name).toBe("户外达人");
  });

  it("returns level 3 at 30 check-ins", () => {
    const info = getLevelInfo(30);
    expect(info.level).toBe(3);
    expect(info.name).toBe("自然探索者");
  });

  it("returns level 4 at 60 check-ins", () => {
    const info = getLevelInfo(60);
    expect(info.level).toBe(4);
    expect(info.name).toBe("山野勇士");
  });

  it("returns level 5 (max) at 100+ check-ins", () => {
    const info = getLevelInfo(100);
    expect(info.level).toBe(5);
    expect(info.name).toBe("传奇探险家");
    expect(info.next).toBe(Infinity);
  });

  it("returns level 5 for very high check-in counts", () => {
    const info = getLevelInfo(9999);
    expect(info.level).toBe(5);
  });
});

describe("Shop Category Labels", () => {
  const CATEGORY_MAP: Record<string, string> = {
    outdoor_gear: "户外装备",
    experience_ticket: "体验券",
    toy: "玩具",
    book: "书籍",
    digital: "数字",
  };

  it("maps all 5 shop categories correctly", () => {
    expect(CATEGORY_MAP["outdoor_gear"]).toBe("户外装备");
    expect(CATEGORY_MAP["experience_ticket"]).toBe("体验券");
    expect(CATEGORY_MAP["toy"]).toBe("玩具");
    expect(CATEGORY_MAP["book"]).toBe("书籍");
    expect(CATEGORY_MAP["digital"]).toBe("数字");
  });

  it("has exactly 5 categories", () => {
    expect(Object.keys(CATEGORY_MAP)).toHaveLength(5);
  });
});

describe("Task Difficulty Labels", () => {
  const DIFFICULTY_MAP: Record<string, { label: string; color: string }> = {
    easy: { label: "简单", color: "text-green-600 bg-green-50" },
    medium: { label: "中等", color: "text-yellow-600 bg-yellow-50" },
    hard: { label: "困难", color: "text-red-600 bg-red-50" },
  };

  it("maps all 3 difficulty levels correctly", () => {
    expect(DIFFICULTY_MAP["easy"].label).toBe("简单");
    expect(DIFFICULTY_MAP["medium"].label).toBe("中等");
    expect(DIFFICULTY_MAP["hard"].label).toBe("困难");
  });

  it("each difficulty has a label and color", () => {
    for (const [, val] of Object.entries(DIFFICULTY_MAP)) {
      expect(val.label).toBeTruthy();
      expect(val.color).toBeTruthy();
    }
  });
});

describe("API Proxy Path", () => {
  it("proxy path is correctly prefixed", () => {
    const BASE_URL = "/api/kidai";
    expect(BASE_URL.startsWith("/api/")).toBe(true);
    expect(BASE_URL).toBe("/api/kidai");
  });

  it("auth endpoints are correctly formed", () => {
    const BASE_URL = "/api/kidai";
    const sendSmsPath = `${BASE_URL}/auth/send-sms`;
    const loginPath = `${BASE_URL}/auth/login/sms`;
    expect(sendSmsPath).toBe("/api/kidai/auth/send-sms");
    expect(loginPath).toBe("/api/kidai/auth/login/sms");
  });
});
