import type { SettingsFormDefaults, SettingsPageViewModel } from "../../domain/settings/settingsSelectors";

export type SettingsForm = SettingsFormDefaults;
export type SettingsTournament = NonNullable<SettingsPageViewModel["tournament"]>;
export type SettingsSponsor = SettingsPageViewModel["sponsors"][number];

export type SettingsNotice = { tone: "success" | "danger"; message: string };

export type FormChange = <K extends keyof SettingsForm>(field: K, value: SettingsForm[K]) => void;
