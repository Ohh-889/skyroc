// oxlint-disable unicorn/require-module-specifiers
/**
 * Backend authentication types in the Api.Auth namespace.
 *
 * 命名空间 Api.Auth
 *
 * 后端 API 模块：认证模块
 */
declare global {
  namespace Api.Auth {
    /**
     * Fields required by all sign-in methods. They are optional here because fetchLogin supplies them automatically.
     *
     * 每种登录方式都要带的字段
     *
     * 它们不是用户填的表单项，由 fetchLogin 统一补上，所以在类型上是可选的
     */
    type LoginContext = {
      /**
       * Client ID from sys_client.client_id. Each row represents one client such as the admin site, app, or mini
       * program.
       *
       * 客户端 id，对应后端 sys_client.client_id，一行是一个端（PC 后台 / App / 小程序）
       */
      clientId?: string;
      /** Whether to stay signed in. The server determines session duration. 是否保持登录，具体会话时长由后端决定 */
      remember?: boolean;
      /** Tenant ID. 租户id */
      tenantId?: string;
    };

    /** Sign in with a username and password. 账号密码登录 */
    type PwdLoginParams = LoginContext & {
      /** Text from the image CAPTCHA. 图形验证码内容 */
      code?: string;
      grantType?: 'password';
      /** Password. 密码 */
      password: string;
      /** Username. 用户名 */
      userName: string;
      /** Unique ID of the image CAPTCHA. 图形验证码唯一标识 */
      uuid?: string;
    };

    /** Sign in with an SMS code. 手机验证码登录 */
    type SmsLoginParams = LoginContext & {
      grantType: 'sms';
      /** Phone number linked to the account. 账号绑定的手机号 */
      phone: string;
      /** Code sent by POST /auth/sms/code. POST /auth/sms/code 发到手机上的验证码 */
      smsCode: string;
    };

    /** Sign in with an email code. 邮箱验证码登录 */
    type EmailLoginParams = LoginContext & {
      /** Email address linked to the account. 账号绑定的邮箱 */
      email: string;
      /** Code sent by POST /auth/email/code. POST /auth/email/code 发到邮箱里的验证码 */
      emailCode: string;
      grantType: 'email';
    };

    /**
     * Sign-in parameters discriminated by grantType. The server rejects mixed fields with HTTP 422. Add a union member
     * for each new method instead of extending an existing one with optional fields.
     *
     * 登录请求参数，按 grantType 分派
     *
     * 和后端那个可辨识联合一一对应：每种方式各要哪些字段是分开声明的，混着传会被后端 422。 加一种登录方式在这里加一个成员，别往某一种上挂可选字段。
     */
    type LoginParams = EmailLoginParams | PwdLoginParams | SmsLoginParams;

    /** Parameters for requesting an SMS sign-in code. 发手机登录验证码的参数 */
    type SmsCodeParams = {
      /** Recipient phone number linked to an account. 收验证码的手机号，必须是某个账号绑定的号码 */
      phone: string;
      /** Tenant ID. 租户id */
      tenantId?: string;
    };

    /** Parameters for requesting an email sign-in code. 发邮箱登录验证码的参数 */
    type EmailCodeParams = {
      /** Recipient email address linked to an account. 收验证码的邮箱，必须是某个账号绑定的地址 */
      email: string;
      /** Tenant ID. 租户id */
      tenantId?: string;
    };

    /** Sign-in response. 登录响应数据 */
    type LoginResponse = LoginToken;

    /** Tenant option in the sign-in dropdown. 登录页租户下拉框里的一项 */
    interface LoginTenantOption {
      /** Company name shown in the dropdown. 企业名称，下拉框显示的就是它 */
      companyName: string;
      /** Associated domain, or an empty string if unset. 绑定的域名，没配就是空串 */
      domain: string;
      /** Tenant ID sent unchanged when signing in or requesting a code. 租户编号，登录和发码时原样带回后端 */
      tenantId: string;
    }

    /** Response from the public GET /auth/tenant/list endpoint. GET /auth/tenant/list 的响应，不需要登录就能拿 */
    interface LoginTenantInfo {
      /**
       * Whether this deployment supports multiple tenants. Hide the dropdown when false.
       *
       * 这个部署是不是多租户，false 时登录页不显示下拉框
       */
      tenantEnabled: boolean;
      /**
       * Tenant list named after RuoYi's LoginTenantVo.voList. Empty in single-tenant mode.
       *
       * 字段名跟着后端（RuoYi 的 LoginTenantVo）叫 voList，关闭多租户时是空数组
       */
      voList: LoginTenantOption[];
    }

    /** Image CAPTCHA. 图形验证码 */
    interface CaptchaInfo {
      /** Whether image CAPTCHA verification is enabled. 当前是否启用图形验证码 */
      captcha_enabled: boolean;
      /** Base64-encoded PNG without the data URL prefix. Base64 编码的 PNG 图片，不包含 data URL 前缀 */
      img: null | string;
      /** Unique CAPTCHA ID. 验证码唯一标识 */
      uuid: null | string;
    }

    /**
     * Sign-in tokens. Both /auth/login and /auth/refreshToken return all four fields. The internal renewal flow passes
     * only two, so the other two are optional.
     *
     * 登录令牌
     *
     * 后端 /auth/login 和 /auth/refreshToken 四个字段都给，续签流程内部只传两个，所以那两个是可选的
     */
    interface LoginToken {
      /**
       * Seconds until the access token expires. Renew early to avoid a 401 response.
       *
       * 访问令牌还有多少秒过期，据此提前续签，不用等一次 401
       */
      expiresIn?: number;
      /** Seconds until the refresh token expires. Expiration requires signing in again. 刷新令牌还有多少秒过期，到期前没续过签就要重新登录 */
      refreshExpiresIn?: number;
      /** Single-use refresh token. 刷新令牌，只能用一次，用过即作废 */
      refreshToken: string;
      /** Access token. 访问令牌 */
      token: string;
    }

    /** User information. 用户信息 */
    interface UserInfo {
      /** Button permissions granted to the user. 用户按钮权限列表 */
      buttons: string[];
      /** Display nickname. 昵称，给界面显示用 */
      nickname: string;
      /** Roles assigned to the user. 用户角色列表 */
      roles: string[];
      /** User ID. 用户 ID */
      userId: string;
      /** Username. 用户名 */
      userName: string;
    }

    /** User authentication details. 用户认证信息 */
    type Info = {
      /** Access token. 访问令牌 */
      token: LoginToken['token'];
      /** User information. 用户信息 */
      userInfo: UserInfo;
    };
  }
}

export {};
