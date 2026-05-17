import React from "react";
import {
  User,
  Bell,
  Shield,
  Palette,
  SortAsc,
  Filter,
  ChevronRight,
} from "lucide-react";
import { Button } from "../components/ui/button";

interface SettingsProps {
  isDarkMode: boolean;
  onSortChange?: (sortBy: string) => void;
}

export default function Settings({ isDarkMode, onSortChange }: SettingsProps) {
  const sections = [
    {
      title: "Profile Settings",
      icon: User,
      description: "Manage your personal information and account security",
      items: [
        { label: "Display Name", value: "Campus Admin", type: "text" },
        { label: "Email Address", value: "admin@campus.edu", type: "text" },
      ],
    },
    {
      title: "Preferences",
      icon: Palette,
      description: "Customize your dashboard experience and layout",
      items: [
        {
          label: "Default View",
          value: "Dashboard",
          type: "select",
          options: ["Dashboard", "Floor Map", "Analytics"],
        },
        {
          label: "Room Sorting",
          value: "Capacity (High to Low)",
          type: "select",
          options: [
            "Name",
            "Capacity (High to Low)",
            "Capacity (Low to High)",
            "Status",
          ],
          action: onSortChange,
        },
      ],
    },
    {
      title: "Notifications",
      icon: Bell,
      description: "Control how you receive alerts and updates",
      items: [
        { label: "Email Alerts", value: true, type: "toggle" },
        { label: "Push Notifications", value: true, type: "toggle" },
        { label: "Emergency Broadcasts", value: true, type: "toggle" },
      ],
    },
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-2">
          Manage your campus preferences and system configuration
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <div className="space-y-1">
          {sections.map((section, index) => (
            <button
              key={index}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                index === 0
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <section.icon className="w-4 h-4" />
                {section.title}
              </div>
              <ChevronRight className="w-4 h-4 opacity-50" />
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="md:col-span-3 space-y-6">
          {sections.map((section, index) => (
            <div
              key={index}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center gap-3 mb-1">
                  <section.icon className="w-5 h-5 text-emerald-600" />
                  <h2 className="text-lg font-bold text-gray-900">
                    {section.title}
                  </h2>
                </div>
                <p className="text-sm text-gray-500">{section.description}</p>
              </div>

              <div className="p-6 space-y-6">
                {section.items.map((item, itemIndex) => (
                  <div
                    key={itemIndex}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        {item.label}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Configure your {item.label.toLowerCase()}
                      </p>
                    </div>

                    {item.type === "toggle" ? (
                      <button
                        className={`w-11 h-6 rounded-full transition-colors relative ${
                          item.value ? "bg-emerald-600" : "bg-gray-200"
                        }`}
                      >
                        <div
                          className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                            item.value ? "translate-x-6" : "translate-x-1"
                          }`}
                        />
                      </button>
                    ) : item.type === "select" ? (
                      <select
                        className="bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block w-48 p-2.5"
                        onChange={(e) => item.action?.(e.target.value)}
                        defaultValue={item.value as string}
                      >
                        {item.options?.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-sm font-medium text-gray-600">
                        {item.value as string}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline">Discard Changes</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
              Save Configuration
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
