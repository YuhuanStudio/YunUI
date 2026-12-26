import * as React from 'react';

interface LanguageOption {
    /** Locale code (e.g. "en", "zh-TW"). */
    value: string;
    /** Display name for the locale. */
    label: string;
}
interface LanguageSwitcherProps {
    /** Available languages. The host app supplies these. */
    locales: LanguageOption[];
    /** Currently active locale value. */
    currentLocale: string;
    /** Called when the user picks a different locale. Host owns cookie/reload. */
    onChange: (locale: string) => void;
    /** `icon` is a globe, `pill` a capsule with the name, `field` a form field as wide and tall as a Picker beside it. */
    variant?: "icon" | "pill" | "field";
    /** Height of the `field`: 36 or 28px, as a Picker's. @defaultValue "md" */
    size?: "sm" | "md";
    /** Dropdown alignment */
    align?: "left" | "right";
    /** Accessible label for the trigger. */
    label?: string;
    /** Disables the control while a change is in flight. */
    pending?: boolean;
    /** Additional className */
    className?: string;
}
/** Locale picker dropdown; the host owns the actual locale change (cookie/reload). */
declare function LanguageSwitcher({ locales, currentLocale, onChange, variant, align, label, pending, className, size, }: LanguageSwitcherProps): React.JSX.Element;

export { type LanguageOption, LanguageSwitcher, LanguageSwitcher as default };
