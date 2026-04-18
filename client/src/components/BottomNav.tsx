import { Link, useLocation } from "wouter";
import { Home, ListChecks, Users, ShoppingBag, User } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/", label: "首页", icon: Home },
  { path: "/tasks", label: "任务", icon: ListChecks },
  { path: "/square", label: "广场", icon: Users },
  { path: "/shop", label: "商城", icon: ShoppingBag },
  { path: "/profile", label: "我的", icon: User },
];

export default function BottomNav() {
  const [location] = useLocation();

  return (
    <nav className="bottom-nav">
      <div className="flex items-center justify-around h-16">
        {navItems.map(({ path, label, icon: Icon }) => {
          const isActive =
            path === "/" ? location === "/" : location.startsWith(path);
          return (
            <Link key={path} href={path}>
              <button
                className={cn(
                  "flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl transition-all duration-200",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <div
                  className={cn(
                    "p-1.5 rounded-xl transition-all duration-200",
                    isActive && "bg-primary/10"
                  )}
                >
                  <Icon
                    size={22}
                    strokeWidth={isActive ? 2.5 : 1.8}
                    className={cn(isActive && "drop-shadow-sm")}
                  />
                </div>
                <span
                  className={cn(
                    "text-[10px] font-semibold leading-none",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {label}
                </span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
