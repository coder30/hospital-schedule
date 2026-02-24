import { useState, useCallback } from "react";
import { View, Text, Input, Picker } from "@tarojs/components";
import {
  ShiftPreset,
  TimeType,
  COLOR_OPTIONS,
  ICON_OPTIONS,
  TIME_PRESETS,
  formatTimeRange,
} from "../../types/schedule";
import "./shift-manager.css";

interface ShiftManagerProps {
  presets: ShiftPreset[];
  onPresetsChange: (presets: ShiftPreset[]) => void;
}

// Generate a simple unique id
const generateId = (): string => {
  return `shift_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
};

export default function ShiftManager({
  presets,
  onPresetsChange,
}: ShiftManagerProps) {
  const [showEditor, setShowEditor] = useState(false);
  const [editingPreset, setEditingPreset] = useState<ShiftPreset | null>(null);
  const [editName, setEditName] = useState("");
  const [editColorIndex, setEditColorIndex] = useState(0);
  const [editIcon, setEditIcon] = useState(ICON_OPTIONS[0]);
  const [editTimeType, setEditTimeType] = useState<TimeType>("allDay");
  const [editStartTime, setEditStartTime] = useState("08:00");
  const [editEndTime, setEditEndTime] = useState("17:00");
  const [editCrossDay, setEditCrossDay] = useState(false);

  // Open editor to create new preset
  const handleAdd = useCallback(() => {
    setEditingPreset(null);
    setEditName("");
    setEditColorIndex(0);
    setEditIcon(ICON_OPTIONS[0]);
    setEditTimeType("allDay");
    setEditStartTime("08:00");
    setEditEndTime("17:00");
    setEditCrossDay(false);
    setShowEditor(true);
  }, []);

  // Open editor to edit existing preset
  const handleEdit = useCallback((preset: ShiftPreset) => {
    setEditingPreset(preset);
    setEditName(preset.name);
    const colorIdx = COLOR_OPTIONS.findIndex((c) => c.color === preset.color);
    setEditColorIndex(colorIdx >= 0 ? colorIdx : 0);
    setEditIcon(preset.icon);
    setEditTimeType(preset.timeType);
    setEditStartTime(preset.startTime || "08:00");
    setEditEndTime(preset.endTime || "17:00");
    setEditCrossDay(preset.crossDay || false);
    setShowEditor(true);
  }, []);

  // Delete a preset
  const handleDelete = useCallback(
    (presetId: string) => {
      const next = presets.filter((p) => p.id !== presetId);
      onPresetsChange(next);
    },
    [presets, onPresetsChange],
  );

  // Save preset (create or update)
  const handleSave = useCallback(() => {
    const name = editName.trim();
    if (name.length === 0) return;

    const selectedColor = COLOR_OPTIONS[editColorIndex];
    const timeData =
      editTimeType === "allDay"
        ? {
            timeType: "allDay" as TimeType,
            startTime: "",
            endTime: "",
            crossDay: false,
          }
        : {
            timeType: "custom" as TimeType,
            startTime: editStartTime,
            endTime: editEndTime,
            crossDay: editCrossDay,
          };

    if (editingPreset) {
      // Update existing
      const next = presets.map((p) =>
        p.id === editingPreset.id
          ? {
              ...p,
              name,
              color: selectedColor.color,
              bgColor: selectedColor.bgColor,
              icon: editIcon,
              ...timeData,
            }
          : p,
      );
      onPresetsChange(next);
    } else {
      // Create new
      const newPreset: ShiftPreset = {
        id: generateId(),
        name,
        color: selectedColor.color,
        bgColor: selectedColor.bgColor,
        icon: editIcon,
        ...timeData,
      };
      onPresetsChange([...presets, newPreset]);
    }
    setShowEditor(false);
  }, [
    editName,
    editColorIndex,
    editIcon,
    editTimeType,
    editStartTime,
    editEndTime,
    editCrossDay,
    editingPreset,
    presets,
    onPresetsChange,
  ]);

  // Handle time preset quick select
  const handleTimePresetSelect = useCallback(
    (tp: (typeof TIME_PRESETS)[number]) => {
      setEditStartTime(tp.startTime);
      setEditEndTime(tp.endTime);
      setEditCrossDay(tp.crossDay);
    },
    [],
  );

  // Cancel editing
  const handleCancel = useCallback(() => {
    setShowEditor(false);
  }, []);

  return (
    <View className="shift-manager">
      <View className="sm-header">
        <Text className="sm-title">班种管理</Text>
        <Text className="sm-subtitle">预设班种后，排班时一键选择</Text>
      </View>

      {/* Preset list */}
      <View className="sm-list">
        {presets.map((preset) => (
          <View className="sm-item" key={preset.id}>
            <View className="sm-item-left">
              <View
                className="sm-item-badge"
                style={{ backgroundColor: preset.bgColor }}
              >
                <Text className="sm-item-icon">{preset.icon}</Text>
              </View>
              <View className="sm-item-info">
                <Text className="sm-item-name" style={{ color: preset.color }}>
                  {preset.name}
                </Text>
                <Text className="sm-item-time">{formatTimeRange(preset)}</Text>
              </View>
            </View>
            <View className="sm-item-actions">
              <View
                className="sm-action-btn sm-edit-btn"
                onClick={() => handleEdit(preset)}
              >
                <Text className="sm-action-text">编辑</Text>
              </View>
              <View
                className="sm-action-btn sm-delete-btn"
                onClick={() => handleDelete(preset.id)}
              >
                <Text className="sm-action-text sm-delete-text">删除</Text>
              </View>
            </View>
          </View>
        ))}

        {presets.length === 0 && (
          <View className="sm-empty">
            <Text className="sm-empty-text">暂无班种，请点击下方按钮添加</Text>
          </View>
        )}
      </View>

      {/* Add button */}
      {!showEditor && (
        <View className="sm-add-btn" onClick={handleAdd}>
          <Text className="sm-add-text">+ 新增班种</Text>
        </View>
      )}

      {/* Editor panel */}
      {showEditor && (
        <View className="sm-editor">
          <View className="sm-editor-header">
            <Text className="sm-editor-title">
              {editingPreset ? "编辑班种" : "新增班种"}
            </Text>
          </View>

          {/* Name input */}
          <View className="sm-field">
            <Text className="sm-field-label">班种名称</Text>
            <View className="sm-name-input-wrapper">
              <Input
                className="sm-name-input"
                type="text"
                placeholder="如：日班、夜班、急诊班"
                maxlength={8}
                value={editName}
                onInput={(e) => setEditName(e.detail.value)}
              />
            </View>
          </View>

          {/* Time type selection */}
          <View className="sm-field">
            <Text className="sm-field-label">时间设置</Text>
            <View className="sm-time-type-row">
              <View
                className={`sm-time-type-btn ${editTimeType === "allDay" ? "active" : ""}`}
                onClick={() => setEditTimeType("allDay")}
              >
                <Text className="sm-time-type-text">全天</Text>
              </View>
              <View
                className={`sm-time-type-btn ${editTimeType === "custom" ? "active" : ""}`}
                onClick={() => setEditTimeType("custom")}
              >
                <Text className="sm-time-type-text">自定义时间</Text>
              </View>
            </View>

            {editTimeType === "custom" && (
              <View className="sm-time-custom">
                {/* Quick time presets */}
                <View className="sm-time-presets">
                  {TIME_PRESETS.map((tp) => {
                    const isActive =
                      editStartTime === tp.startTime &&
                      editEndTime === tp.endTime &&
                      editCrossDay === tp.crossDay;
                    return (
                      <View
                        className={`sm-time-preset-chip ${isActive ? "active" : ""}`}
                        key={tp.label}
                        onClick={() => handleTimePresetSelect(tp)}
                      >
                        <Text className="sm-time-preset-text">{tp.label}</Text>
                      </View>
                    );
                  })}
                </View>

                {/* Manual time pickers */}
                <View className="sm-time-picker-row">
                  <View className="sm-time-picker-item">
                    <Text className="sm-time-picker-label">开始</Text>
                    <Picker
                      mode="time"
                      value={editStartTime}
                      onChange={(e) => setEditStartTime(e.detail.value)}
                    >
                      <View className="sm-time-picker-value">
                        <Text className="sm-time-picker-text">
                          {editStartTime}
                        </Text>
                        <Text className="sm-time-picker-arrow">▾</Text>
                      </View>
                    </Picker>
                  </View>

                  <Text className="sm-time-separator">至</Text>

                  <View className="sm-time-picker-item">
                    <Text className="sm-time-picker-label">
                      结束{editCrossDay ? "(次日)" : ""}
                    </Text>
                    <Picker
                      mode="time"
                      value={editEndTime}
                      onChange={(e) => setEditEndTime(e.detail.value)}
                    >
                      <View className="sm-time-picker-value">
                        <Text className="sm-time-picker-text">
                          {editEndTime}
                        </Text>
                        <Text className="sm-time-picker-arrow">▾</Text>
                      </View>
                    </Picker>
                  </View>
                </View>

                {/* Cross day toggle */}
                <View
                  className="sm-cross-day-toggle"
                  onClick={() => setEditCrossDay(!editCrossDay)}
                >
                  <View
                    className={`sm-toggle-switch ${editCrossDay ? "on" : ""}`}
                  >
                    <View className="sm-toggle-thumb" />
                  </View>
                  <Text className="sm-cross-day-label">跨天（次日结束）</Text>
                </View>
              </View>
            )}
          </View>

          {/* Color picker */}
          <View className="sm-field">
            <Text className="sm-field-label">选择颜色</Text>
            <View className="sm-color-grid">
              {COLOR_OPTIONS.map((opt, idx) => (
                <View
                  className={`sm-color-item ${editColorIndex === idx ? "active" : ""}`}
                  key={opt.color}
                  style={{
                    backgroundColor: opt.bgColor,
                    borderColor: opt.color,
                  }}
                  onClick={() => setEditColorIndex(idx)}
                >
                  <View
                    className="sm-color-dot"
                    style={{ backgroundColor: opt.color }}
                  />
                  {editColorIndex === idx && (
                    <Text className="sm-color-check">✓</Text>
                  )}
                </View>
              ))}
            </View>
          </View>

          {/* Icon picker */}
          <View className="sm-field">
            <Text className="sm-field-label">选择图标</Text>
            <View className="sm-icon-grid">
              {ICON_OPTIONS.map((icon) => (
                <View
                  className={`sm-icon-item ${editIcon === icon ? "active" : ""}`}
                  key={icon}
                  onClick={() => setEditIcon(icon)}
                >
                  <Text className="sm-icon-text">{icon}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Preview */}
          <View className="sm-field">
            <Text className="sm-field-label">预览</Text>
            <View className="sm-preview">
              <View
                className="sm-preview-badge"
                style={{
                  backgroundColor: COLOR_OPTIONS[editColorIndex].bgColor,
                }}
              >
                <Text className="sm-preview-icon">{editIcon}</Text>
              </View>
              <View className="sm-preview-info">
                <Text
                  className="sm-preview-name"
                  style={{ color: COLOR_OPTIONS[editColorIndex].color }}
                >
                  {editName || "班种名称"}
                </Text>
                <Text className="sm-preview-time">
                  {editTimeType === "allDay"
                    ? "全天"
                    : `${editStartTime}-${editCrossDay ? "次日" : ""}${editEndTime}`}
                </Text>
              </View>
            </View>
          </View>

          {/* Action buttons */}
          <View className="sm-editor-actions">
            <View className="sm-cancel-btn" onClick={handleCancel}>
              <Text className="sm-cancel-text">取消</Text>
            </View>
            <View className="sm-save-btn" onClick={handleSave}>
              <Text className="sm-save-text">保存</Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}
