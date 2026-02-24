import { useState, useMemo, useCallback } from "react";
import { View, Text } from "@tarojs/components";
import {
  ShiftPreset,
  ScheduleMap,
  DateString,
  formatTimeRange,
  formatTimeShort,
} from "../../types/schedule";
import {
  formatDate,
  getDaysInMonth,
  getFirstDayOfMonth,
  getToday,
  isSameDay,
  WEEKDAY_LABELS,
} from "../../utils/date";
import "./index.css";

interface ScheduleCalendarProps {
  scheduleData: ScheduleMap;
  presets: ShiftPreset[];
  onScheduleChange: (date: DateString, presetId: string) => void;
}

export default function ScheduleCalendar({
  scheduleData,
  presets,
  onScheduleChange,
}: ScheduleCalendarProps) {
  const today = getToday();
  const now = new Date();
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(now.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState<DateString | null>(null);
  const [showYearMonthPicker, setShowYearMonthPicker] = useState(false);
  const [pickerYear, setPickerYear] = useState(currentYear);

  // Build preset lookup map
  const presetMap = useMemo(() => {
    const map: Record<string, ShiftPreset> = {};
    presets.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [presets]);

  // Month list
  const monthList = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => i + 1);
  }, []);

  // Build calendar grid data
  const calendarDays = useMemo(() => {
    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
    const days: Array<{ day: number; dateStr: DateString } | null> = [];

    // Padding for the first week
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // Actual days
    for (let d = 1; d <= daysInMonth; d++) {
      days.push({
        day: d,
        dateStr: formatDate(currentYear, currentMonth, d),
      });
    }

    return days;
  }, [currentYear, currentMonth]);

  // Navigate to previous month
  const goToPrevMonth = useCallback(() => {
    if (currentMonth === 1) {
      setCurrentYear(currentYear - 1);
      setCurrentMonth(12);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
    setSelectedDate(null);
  }, [currentYear, currentMonth]);

  // Navigate to next month
  const goToNextMonth = useCallback(() => {
    if (currentMonth === 12) {
      setCurrentYear(currentYear + 1);
      setCurrentMonth(1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
    setSelectedDate(null);
  }, [currentYear, currentMonth]);

  // Toggle year-month picker
  const toggleYearMonthPicker = useCallback(() => {
    setShowYearMonthPicker((prev) => {
      if (!prev) {
        setPickerYear(currentYear);
      }
      return !prev;
    });
  }, [currentYear]);

  // Handle year change in picker
  const handlePickerYearChange = useCallback((year: number) => {
    setPickerYear(year);
  }, []);

  // Handle month select in picker
  const handleMonthSelect = useCallback(
    (month: number) => {
      setCurrentYear(pickerYear);
      setCurrentMonth(month);
      setShowYearMonthPicker(false);
      setSelectedDate(null);
    },
    [pickerYear],
  );

  // Handle date click
  const handleDateClick = useCallback((dateStr: DateString) => {
    setSelectedDate((prev) => (prev === dateStr ? null : dateStr));
  }, []);

  // Handle shift select from preset buttons
  const handleShiftSelect = useCallback(
    (presetId: string) => {
      if (!selectedDate) return;
      onScheduleChange(selectedDate, presetId);
      // Close the popup after selecting a shift
      setSelectedDate(null);
    },
    [selectedDate, onScheduleChange],
  );

  // Close the shift popup
  const closeShiftPopup = useCallback(() => {
    setSelectedDate(null);
  }, []);

  // Get preset for a date
  const getPresetForDate = (dateStr: DateString): ShiftPreset | null => {
    const presetId = scheduleData[dateStr];
    if (!presetId) return null;
    return presetMap[presetId] || null;
  };

  return (
    <View className="schedule-calendar">
      {/* Header: Month navigation */}
      <View className="calendar-header">
        <View className="nav-btn" onClick={goToPrevMonth}>
          <Text className="nav-btn-text">‹</Text>
        </View>
        <View className="header-title-wrapper" onClick={toggleYearMonthPicker}>
          <Text className="header-title">
            {currentYear}年{String(currentMonth).padStart(2, "0")}月
          </Text>
          <Text className={`header-arrow ${showYearMonthPicker ? "open" : ""}`}>
            ▾
          </Text>
        </View>
        <View className="nav-btn" onClick={goToNextMonth}>
          <Text className="nav-btn-text">›</Text>
        </View>
      </View>

      {/* Year-Month Picker */}
      {showYearMonthPicker && (
        <View className="ym-picker-panel">
          <View className="ym-picker-year-row">
            <View
              className="ym-picker-year-arrow"
              onClick={() => handlePickerYearChange(pickerYear - 1)}
            >
              <Text className="ym-picker-year-arrow-text">‹</Text>
            </View>
            <Text className="ym-picker-year-text">{pickerYear}年</Text>
            <View
              className="ym-picker-year-arrow"
              onClick={() => handlePickerYearChange(pickerYear + 1)}
            >
              <Text className="ym-picker-year-arrow-text">›</Text>
            </View>
          </View>
          <View className="ym-picker-month-grid">
            {monthList.map((month) => {
              const isCurrentMonth =
                pickerYear === currentYear && month === currentMonth;
              const isTodayMonth =
                pickerYear === now.getFullYear() &&
                month === now.getMonth() + 1;
              let monthCellClass = "ym-picker-month-cell";
              if (isCurrentMonth) monthCellClass += " active";
              if (isTodayMonth && !isCurrentMonth) monthCellClass += " today";
              return (
                <View
                  className={monthCellClass}
                  key={month}
                  onClick={() => handleMonthSelect(month)}
                >
                  <Text className="ym-picker-month-text">{month}月</Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* Weekday row */}
      <View className="weekday-row">
        {WEEKDAY_LABELS.map((label) => (
          <View className="weekday-cell" key={label}>
            <Text className="weekday-text">{label}</Text>
          </View>
        ))}
      </View>

      {/* Calendar grid */}
      <View className="calendar-grid">
        {calendarDays.map((item, index) => {
          if (!item) {
            return <View className="day-cell empty" key={`empty-${index}`} />;
          }

          const { day, dateStr } = item;
          const isToday = isSameDay(dateStr, today);
          const isSelected = selectedDate
            ? isSameDay(dateStr, selectedDate)
            : false;
          const preset = getPresetForDate(dateStr);

          let cellClass = "day-cell";
          if (isToday) cellClass += " today";
          if (isSelected) cellClass += " selected";
          if (preset) cellClass += " has-shift";

          return (
            <View
              className={cellClass}
              key={dateStr}
              onClick={() => handleDateClick(dateStr)}
            >
              <Text className="day-number">{day}</Text>
              {preset && (
                <View
                  className="shift-badge"
                  style={{ backgroundColor: preset.bgColor }}
                >
                  <Text className="shift-badge-text">{preset.icon}</Text>
                </View>
              )}
              {preset && (
                <Text className="shift-label" style={{ color: preset.color }}>
                  {preset.name}
                </Text>
              )}
              {preset && (
                <Text className="shift-time" style={{ color: preset.color }}>
                  {formatTimeShort(preset)}
                </Text>
              )}
            </View>
          );
        })}
      </View>

      {/* Shift selection popup */}
      {selectedDate && (
        <View className="shift-popup-overlay" onClick={closeShiftPopup}>
          <View className="shift-popup" onClick={(e) => e.stopPropagation()}>
            {/* Popup header with close button */}
            <View className="shift-popup-header">
              <Text className="shift-popup-title">
                {selectedDate.replace(/-/g, "/")} 排班设置
              </Text>
              <View className="shift-popup-close" onClick={closeShiftPopup}>
                <Text className="shift-popup-close-text">✕</Text>
              </View>
            </View>

            {/* Popup body */}
            {presets.length > 0 ? (
              <View className="shift-options">
                {presets.map((preset) => {
                  const isActive = scheduleData[selectedDate] === preset.id;
                  return (
                    <View
                      className={`shift-option-card ${isActive ? "active" : ""}`}
                      key={preset.id}
                      style={{
                        borderColor: isActive ? preset.color : "#E0E0E0",
                        backgroundColor: isActive ? preset.bgColor : "#FFFFFF",
                      }}
                      onClick={() => handleShiftSelect(preset.id)}
                    >
                      <Text className="shift-option-icon">{preset.icon}</Text>
                      <Text
                        className="shift-option-label"
                        style={{ color: isActive ? preset.color : "#666666" }}
                      >
                        {preset.name}
                      </Text>
                      <Text
                        className="shift-option-time"
                        style={{ color: isActive ? preset.color : "#999999" }}
                      >
                        {formatTimeRange(preset)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View className="shift-empty-hint">
                <Text className="shift-empty-hint-text">
                  暂无班种，请先在「班种管理」中添加
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Legend */}
      {presets.length > 0 && (
        <View className="legend">
          <View className="legend-header">
            <Text className="legend-header-text">班种一览</Text>
          </View>
          <View className="legend-grid">
            {presets.map((preset) => (
              <View className="legend-card" key={preset.id}>
                <View className="legend-card-inner">
                  <View
                    className="legend-card-bar"
                    style={{ backgroundColor: preset.color }}
                  />
                  <View className="legend-card-content">
                    <Text className="legend-card-icon">{preset.icon}</Text>
                    <Text className="legend-card-name">{preset.name}</Text>
                    {preset.timeType === "custom" && formatTimeRange(preset) ? (
                      <Text className="legend-card-time">
                        {formatTimeRange(preset)}
                      </Text>
                    ) : preset.timeType === "allDay" ? (
                      <Text className="legend-card-time">全天</Text>
                    ) : null}
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}
