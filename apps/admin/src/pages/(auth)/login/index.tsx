import { ButtonLink } from '@shell/ui/antd';
import { createFileRoute } from '@tanstack/react-router';

import { useAuthFormRules } from '@/features/auth/use-auth-form-rules';
import { useInitLogin } from '@/features/auth/use-login';

type AccountKey = 'admin' | 'super' | 'user';

interface Account {
  /** Unique key of the demo account. 演示账号的唯一标识。 */
  key: AccountKey;
  /** Text shown on the quick login button. 快捷登录按钮上的文字。 */
  label: string;
  /** Password submitted on quick login. 快捷登录时提交的密码。 */
  password: string;
  /** Username submitted on quick login. 快捷登录时提交的用户名。 */
  userName: string;
}

type LoginParams = Pick<Account, 'password' | 'userName'>;

const INITIAL_VALUES = {
  password: '123456',
  userName: 'Soybean'
};

const LOGIN_ACTION_I18N_KEYS = {
  codeLogin: 'page.login.codeLogin.title',
  register: 'page.login.register.title'
} as const satisfies Record<'codeLogin' | 'register', I18n.I18nKey>;

const Login = () => {
  const { t } = useTranslation();

  const [form] = AForm.useForm<LoginParams>();

  const { loading, login } = useInitLogin();

  const {
    formRules: { pwd, userName: userNameRules }
  } = useAuthFormRules();

  const accounts: Account[] = [
    {
      key: 'super',
      label: t('page.login.pwdLogin.superAdmin'),
      password: '123456',
      userName: 'Super'
    },
    {
      key: 'admin',
      label: t('page.login.pwdLogin.admin'),
      password: '123456',
      userName: 'Admin'
    },
    {
      key: 'user',
      label: t('page.login.pwdLogin.user'),
      password: '123456',
      userName: 'User'
    }
  ];

  function handleAccountLogin(account: Account) {
    login({
      password: account.password,
      userName: account.userName
    });
  }

  // Submit on Enter only when nothing is focused; focused inputs and buttons already handle Enter natively
  // 仅在没有聚焦元素时响应回车，输入框和按钮聚焦时由浏览器原生处理，避免重复提交
  useKeyPress('enter', event => {
    if (event.target === document.body) {
      form.submit();
    }
  });

  return (
    <>
      <h3 className="text-xl text-primary font-medium">{t('page.login.pwdLogin.title')}</h3>
      <AForm
        className="pt-24px"
        form={form}
        initialValues={INITIAL_VALUES}
        onFinish={login}
      >
        <AForm.Item
          name="userName"
          rules={userNameRules}
        >
          <AInput size="large" />
        </AForm.Item>

        <AForm.Item
          name="password"
          rules={pwd}
        >
          <AInput.Password
            autoComplete="current-password"
            size="large"
          />
        </AForm.Item>
        <ASpace
          className="w-full"
          orientation="vertical"
          size={24}
        >
          <div className="flex-y-center justify-between">
            <ACheckbox>{t('page.login.pwdLogin.rememberMe')}</ACheckbox>

            <ButtonLink
              btnType="text"
              to="/login/reset-pwd"
            >
              {t('page.login.pwdLogin.forgetPassword')}
            </ButtonLink>
          </div>
          <AButton
            block
            color="primary"
            htmlType="submit"
            loading={loading}
            shape="round"
            size="large"
            type="primary"
          >
            {t('common.confirm')}
          </AButton>
          <div className="flex-y-center justify-between gap-12px">
            <ButtonLink
              block
              className="flex-1"
              to="/login/code-login"
            >
              {t(LOGIN_ACTION_I18N_KEYS.codeLogin) as string}
            </ButtonLink>
            <ButtonLink
              block
              className="flex-1"
              to="/login/register"
            >
              {t(LOGIN_ACTION_I18N_KEYS.register) as string}
            </ButtonLink>
          </div>
          <ADivider className="!m-0 !text-md !text-secondary">{t('page.login.pwdLogin.otherAccountLogin')}</ADivider>
          <div className="flex-center gap-12px">
            {accounts.map(item => {
              return (
                <AButton
                  key={item.key}
                  type="primary"
                  onClick={() => handleAccountLogin(item)}
                >
                  {item.label}
                </AButton>
              );
            })}
          </div>
        </ASpace>
      </AForm>
    </>
  );
};

export const Route = createFileRoute('/(auth)/login/')({
  component: Login,
  staticData: {
    title: 'login',
    i18nKey: 'route.login'
  }
});
