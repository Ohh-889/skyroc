// oxlint-disable unicorn/require-module-specifiers
type PageMessages = import('@/locales/langs').AppLocaleMessages['page'];

declare global {
  namespace I18n {
    interface Page extends PageMessages {}
  }
}

export {};
