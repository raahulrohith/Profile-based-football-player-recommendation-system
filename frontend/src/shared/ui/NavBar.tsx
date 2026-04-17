import { useState } from "react";
import { Bell, User } from "lucide-react";
import { Logo } from "./Logo";
import type { AppView } from "../types/app";

interface NavBarProps {
  activeView: AppView;
  onChange: (view: AppView) => void;
}

const navLinks: { id: AppView | "saved" | "reports"; label: string; disabled?: boolean }[] = [
  { id: "benchmark", label: "Benchmark" },
  { id: "criteria", label: "Search" },
  { id: "saved", label: "Saved", disabled: true },
  { id: "reports", label: "Reports", disabled: true },
];

export function NavBar({ activeView, onChange }: NavBarProps) {
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 h-14 bg-pp-base border-b border-pp-border z-50">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Left */}
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 cursor-default">
            <Logo />
          </div>

          <div className="flex items-center gap-6">
            {navLinks.map((link) => {
              const isActive = !link.disabled && activeView === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => !link.disabled && onChange(link.id as AppView)}
                  disabled={link.disabled}
                  title={link.disabled ? "Coming soon" : undefined}
                  className={`relative text-sm font-medium transition-colors ${
                    link.disabled
                      ? "text-pp-text-tertiary opacity-40 cursor-not-allowed"
                      : isActive
                      ? "text-pp-accent"
                      : "text-pp-text-secondary hover:text-pp-accent"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <div className="absolute -bottom-[14px] left-0 right-0 h-0.5 bg-pp-accent" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-4">
          <button
            disabled
            title="Notifications (coming soon)"
            className="w-9 h-9 rounded flex items-center justify-center text-pp-text-tertiary opacity-40 cursor-not-allowed"
          >
            <Bell className="w-5 h-5" />
          </button>

          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 hover:bg-pp-hover rounded px-2 py-1 transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-pp-card border border-pp-border flex items-center justify-center">
                <User className="w-5 h-5 text-pp-text-secondary" />
              </div>
            </button>

            {showUserMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowUserMenu(false)} />
                <div className="absolute right-0 top-12 w-48 bg-pp-card border border-pp-border rounded-lg shadow-xl z-20">
                  <div className="py-2">
                    {["Profile", "Settings"].map((item) => (
                      <button key={item} className="w-full px-4 py-2 text-left text-sm text-pp-text-secondary hover:bg-pp-hover transition-colors">
                        {item}
                      </button>
                    ))}
                    <div className="my-1 h-px bg-pp-border" />
                    <button className="w-full px-4 py-2 text-left text-sm text-pp-text-secondary hover:bg-pp-hover transition-colors">
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
