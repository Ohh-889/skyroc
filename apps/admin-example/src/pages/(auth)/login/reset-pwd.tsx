import { ButtonLink } from '@shell/ui/antd';
import { createFileRoute } from '@tanstack/react-router';

import { useAuthFormRules } from '@/features/auth/use-auth-form-rules';

interface FormModel {
  /** SMS verification code. 短信验证码。 */
  code: string;
  /** Password entered again for confirmation. 再次输入的密码，用于确认。 */
  confirmPassword: string;
  /** New password for the account. 账号的新密码。 */
  password: string;
  /** Phone number that receives the verification code. 接收验证码的手机号。 */
  phone: string;
}

const ResetPwd = () => {
  const { t } = useTranslation();

  const [form] = AForm.useForm<FormModel>();

  const { createConfirmPwdRule, formRules } = useAuthFormRules();

  function handleSubmit(_params: FormModel) {
    // request to reset password
    showSuccessMessage(t('page.login.common.validateSuccess'));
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
      <h3 className="text-xl text-primary font-medium">{t('page.login.resetPwd.title')}</h3>
      <AForm
        className="pt-24px"
        form={form}
        onFinish={handleSubmit}
      >
        <AForm.Item
          name="phone"
          rules={formRules.phone}
        >
          <AInput
            placeholder={t('page.login.common.phonePlaceholder')}
            size="large"
          />
        </AForm.Item>
        <AForm.Item
          name="code"
          rules={formRules.code}
        >
          <AInput
            placeholder={t('page.login.common.codePlaceholder')}
            size="large"
          />
        </AForm.Item>
        <AForm.Item
          name="password"
          rules={formRules.pwd}
        >
          <AInput.Password
            autoComplete="new-password"
            placeholder={t('page.login.common.passwordPlaceholder')}
            size="large"
          />
        </AForm.Item>
        <AForm.Item
          name="confirmPassword"
          rules={createConfirmPwdRule(form)}
        >
          <AInput.Password
            autoComplete="new-password"
            placeholder={t('page.login.common.confirmPasswordPlaceholder')}
            size="large"
          />
        </AForm.Item>
        <ASpace
          className="w-full"
          orientation="vertical"
          size={18}
        >
          <AButton
            block
            htmlType="submit"
            shape="round"
            size="large"
            type="primary"
          >
            {t('common.confirm')}
          </AButton>

          <ButtonLink
            block
            shape="round"
            size="large"
            to=".."
          >
            {t('page.login.common.back')}
          </ButtonLink>
        </ASpace>
      </AForm>
    </>
  );
};

export const Route = createFileRoute('/(auth)/login/reset-pwd')({
  component: ResetPwd,
  staticData: {
    title: 'login_reset-pwd',
    i18nKey: 'route.login_reset-pwd'
  }
});
