export interface BootboxButton {
  label?: string;
  className?: string;
  callback?: () => boolean | void;
}

export interface BootboxBaseOptions {
  title?: string;
  message?: string;
  className?: string;
  size?: 'small' | 'large' | 'extra-large' | 'sm' | 'lg' | 'xl';
  locale?: string;
  backdrop?: boolean | 'static';
  animate?: boolean;
  closeButton?: boolean;
  centerVertical?: boolean;
  scrollable?: boolean;
  swapButtonOrder?: boolean;
  onEscape?: boolean | (() => boolean | void);
  buttons?: Record<string, BootboxButton>;
}

export interface BootboxAlertOptions extends BootboxBaseOptions {
  message: string;
  callback?: () => void;
}

export interface BootboxConfirmOptions extends BootboxBaseOptions {
  message: string;
  callback: (result: boolean) => void;
}

export interface BootboxPromptInputOption {
  text: string;
  value: string;
}

export interface BootboxPromptOptions extends BootboxBaseOptions {
  title: string;
  value?: string | string[];
  inputType?: string;
  inputOptions?: BootboxPromptInputOption[];
  placeholder?: string;
  required?: boolean;
  callback: (result: string | string[] | null) => boolean | void;
}

export interface BootboxStatic {
  alert(options: BootboxAlertOptions): unknown;
  confirm(options: BootboxConfirmOptions): unknown;
  prompt(options: BootboxPromptOptions): unknown;
  dialog(options: BootboxBaseOptions): unknown;
  hideAll(): void;
  setLocale(locale: string): void;
  setDefaults(options: Partial<BootboxBaseOptions>): void;
}

declare global {
  interface Window {
    bootbox?: BootboxStatic;
  }
}
