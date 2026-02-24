import { useState, useCallback } from "react";
import { View, Text } from "@tarojs/components";
import Taro, { useLoad } from "@tarojs/taro";
import ScheduleCalendar from "../../components/ScheduleCalendar";
import ShiftManager from "../../components/ShiftManager";
import {
  ShiftPreset,
  ScheduleMap,
  DateString,
  DEFAULT_PRESETS,
} from "../../types/schedule";
import "./index.css";

type TabType = "schedule" | "manage";

export default function Index() {
  const [activeTab, setActiveTab] = useState<TabType>("schedule");
  const [scheduleData, setScheduleData] = useState<ScheduleMap>({});
  const [presets, setPresets] = useState<ShiftPreset[]>([]);

  useLoad(() => {
    // Load saved schedule data from local storage
    const saved = Taro.getStorageSync("scheduleData");
    if (saved) {
      try {
        setScheduleData(JSON.parse(saved));
      } catch {
        // ignore parse error
      }
    }
    // Load saved presets (use defaults if none)
    const savedPresets = Taro.getStorageSync("shiftPresets");
    if (savedPresets) {
      try {
        setPresets(JSON.parse(savedPresets));
      } catch {
        setPresets(DEFAULT_PRESETS);
      }
    } else {
      // First time: use default presets
      setPresets(DEFAULT_PRESETS);
      Taro.setStorageSync("shiftPresets", JSON.stringify(DEFAULT_PRESETS));
    }
  });

  const handleScheduleChange = useCallback(
    (date: DateString, presetId: string) => {
      setScheduleData((prev) => {
        const next = { ...prev };
        // If clicking the same shift, toggle it off
        if (next[date] === presetId) {
          delete next[date];
        } else {
          next[date] = presetId;
        }
        // Persist to local storage
        Taro.setStorageSync("scheduleData", JSON.stringify(next));
        return next;
      });
    },
    [],
  );

  const handlePresetsChange = useCallback((newPresets: ShiftPreset[]) => {
    setPresets(newPresets);
    Taro.setStorageSync("shiftPresets", JSON.stringify(newPresets));
  }, []);

  return (
    <View className="index">
      {/* Top tabs */}
      <View className="tab-bar">
        <View
          className={`tab-item ${activeTab === "schedule" ? "active" : ""}`}
          onClick={() => setActiveTab("schedule")}
        >
          <Text className="tab-text">📅 排班日历</Text>
        </View>
        <View
          className={`tab-item ${activeTab === "manage" ? "active" : ""}`}
          onClick={() => setActiveTab("manage")}
        >
          <Text className="tab-text">⚙️ 班种管理</Text>
        </View>
      </View>

      {/* Tab content */}
      {activeTab === "schedule" ? (
        <ScheduleCalendar
          scheduleData={scheduleData}
          presets={presets}
          onScheduleChange={handleScheduleChange}
        />
      ) : (
        <ShiftManager presets={presets} onPresetsChange={handlePresetsChange} />
      )}
    </View>
  );
}
