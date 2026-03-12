import { NavigatorScreenParams } from "@react-navigation/native";

// Auth Stack
export type AuthStackParamList = {
  Login: undefined;
};

// Admin Stack
export type AdminStackParamList = {
  ManageStudies: undefined;
  ManageForms: { studyId: string };
};

// App Stack
export type AppStackParamList = {
  StudiesList: undefined;
  StudyDetail: { studyId: string };
  FormFill: { studyId: string; formId: string };
  SyncStatus: undefined;
  AdminRoot: NavigatorScreenParams<AdminStackParamList>;
};

// Root
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<AppStackParamList>;
};
