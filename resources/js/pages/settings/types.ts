export type SettingsSectionId = 'profile' | 'password' | 'security' | 'appearance';

export type ThemeMode = 'light' | 'dark' | 'system';

export type TwoFactorState = 'off' | 'setting-up' | 'on';

export type SettingsAccountDetails = {
    roleLabel: string | null;
    sections: { id: number; name: string }[];
};
