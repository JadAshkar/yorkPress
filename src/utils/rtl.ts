import { I18nManager } from "react-native";

// Use these instead of marginLeft/marginRight everywhere
export const marginStart = (val: number) =>
  I18nManager.isRTL ? { marginRight: val } : { marginLeft: val };

export const marginEnd = (val: number) =>
  I18nManager.isRTL ? { marginLeft: val } : { marginRight: val };

export const paddingStart = (val: number) =>
  I18nManager.isRTL ? { paddingRight: val } : { paddingLeft: val };

export const paddingEnd = (val: number) =>
  I18nManager.isRTL ? { paddingLeft: val } : { paddingRight: val };

export const isRTL = I18nManager.isRTL;
