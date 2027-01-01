import type { AdminLocaleMessages } from '../langs';
import type { LangOption as SupportedLangOption, LangType as SupportedLangType } from '../types';

type CommonMessages = AdminLocaleMessages['common'];
type DatatableMessages = AdminLocaleMessages['datatable'];
type FormMessages = AdminLocaleMessages['form'];
type IconMessages = AdminLocaleMessages['icon'];
type NotificationMessages = AdminLocaleMessages['notification'];
type RequestMessages = AdminLocaleMessages['request'];
type SystemMessages = AdminLocaleMessages['system'];
type ThemeMessages = AdminLocaleMessages['theme'];

/** Shared i18n type primitives and extension points. 公共的 i18n 类型与扩展点。 */
declare global {
  namespace I18n {
    type LangType = SupportedLangType;

    type LangOption = SupportedLangOption;

    interface LocaleMessages {
      common: Common;
      datatable: Datatable;
      dropdown: Record<App.Global.DropdownKey, string>;
      form: Form;
      icon: Icon;
      notification: Notification;
      page: Page;
      request: Request;
      route: Route;
      system: System;
      theme: Theme;
    }

    interface Schema {
      translation: LocaleMessages;
    }

    type GetI18nKey<T extends object, K extends keyof T = keyof T> = K extends string
      ? T[K] extends object
        ? `${K}.${GetI18nKey<Extract<T[K], object>>}`
        : K
      : never;

    type I18nKey = GetI18nKey<Schema['translation']>;

    interface Common extends CommonMessages {}

    type RouteKey = Router.RoutePath;

    type ReplaceSlash<S extends string> = S extends `${infer A}/${infer B}` ? `${A}_${ReplaceSlash<B>}` : S;

    type TransformPath<P extends string> = P extends '/'
      ? 'home'
      : P extends `/${infer Rest}`
        ? ReplaceSlash<Rest>
        : never;

    type I18nRouteKey = string extends RouteKey ? string : TransformPath<RouteKey>;

    type I18nRouteMap = Record<I18nRouteKey, string>;

    interface Route extends I18nRouteMap {
      notFound: string;
      root: string;
    }

    interface Datatable extends DatatableMessages {}
    interface Form extends FormMessages {}
    interface Icon extends IconMessages {}
    /** Augmented by each app with its own page messages. 由各应用用自己的页面文案扩展。 */
    interface Page {}
    interface Notification extends NotificationMessages {}
    interface Request extends RequestMessages {}
    interface System extends SystemMessages {}
    interface Theme extends ThemeMessages, Record<string, unknown> {}
  }
}
