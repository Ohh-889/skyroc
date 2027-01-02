import process from 'node:process';

import json5 from 'json5';
import { bgRed, bgYellow, green, lightBlue } from 'kolorist';
import type { HttpProxy, ProxyOptions } from 'vite';

/** A local URL prefix and its upstream target. 本地代理前缀与后端服务地址的对应关系。 */
export interface AdminViteServiceConfigItem {
  /** Backend base URL, including any API path. 后端服务的基础地址，可包含 API 路径。 */
  baseURL: string;

  /** Local path prefix stripped before forwarding. 转发请求前会移除的本地路径前缀。 */
  proxyPattern: string;
}

/** Proxy targets for the main service and any additional services. 主服务和附加服务的代理配置。 */
export interface AdminViteServiceConfig extends AdminViteServiceConfigItem {
  /** Additional services with their own path prefixes. 各自使用独立路径前缀的附加服务。 */
  other?: AdminViteServiceConfigItem[];
}

/** Service addresses read from the Vite environment. 从 Vite 环境变量读取的服务地址。 */
export interface AdminViteServiceEnv {
  /** JSON5 string mapping service names to base URLs. 以 JSON5 字符串表示的附加服务名与基础地址的映射。 */
  VITE_OTHER_SERVICE_BASE_URL?: string;

  /** Base URL for the main backend service. 主服务的基础地址。 */
  VITE_SERVICE_BASE_URL?: string;
}

/** Explicit overrides for the service environment variables. 优先于环境变量的服务地址配置。 */
export interface CreateAdminViteServiceConfigOptions {
  /** Additional service URLs as a map or JSON5 string. 附加服务地址，可传入映射对象或 JSON5 字符串。 */
  otherServiceBaseURL?: Record<string, string> | string;

  /** Base URL for the main backend service. 主服务的基础地址。 */
  serviceBaseURL?: string;
}

/** Options for generating Vite's `server.proxy` rules. 用于生成 Vite `server.proxy` 规则的选项。 */
export interface CreateAdminViteProxyOptions {
  /** Generate proxy rules unless explicitly disabled. 是否生成代理规则，默认开启。 */
  enabled?: boolean;

  /** Log local URLs, target URLs and proxy errors to the terminal. 在终端打印本地地址、转发地址和代理错误。 */
  enableLog?: boolean;

  /** Service addresses and their local path prefixes. 服务地址及对应的本地路径前缀。 */
  serviceConfig: AdminViteServiceConfig;
}

type ServiceBaseURLMap = Record<string, string>;

/**
 * Assign a local prefix to each backend. Explicit options override the corresponding environment variables.
 *
 * 为每个后端服务分配本地路径前缀，显式传入的地址优先于对应的环境变量。
 */
export function createAdminViteServiceConfig(
  env: AdminViteServiceEnv,
  options: CreateAdminViteServiceConfigOptions = {}
): AdminViteServiceConfig {
  const { otherServiceBaseURL = env.VITE_OTHER_SERVICE_BASE_URL, serviceBaseURL = env.VITE_SERVICE_BASE_URL } = options;
  const other = resolveOtherServiceBaseURL(otherServiceBaseURL);

  return {
    baseURL: serviceBaseURL ?? '',
    other: Object.entries(other).map(([key, baseURL]) => {
      return {
        baseURL,
        proxyPattern: createAdminViteProxyPattern(key)
      };
    }),
    proxyPattern: createAdminViteProxyPattern()
  };
}

/**
 * Create one proxy rule per service, or return `undefined` when proxying is disabled.
 *
 * 为每个服务创建一条代理规则，关闭代理时返回 `undefined`。
 */
export function createAdminViteProxy(options: CreateAdminViteProxyOptions) {
  const { enabled = true, enableLog = false, serviceConfig } = options;

  if (!enabled) return undefined;

  const proxy: Record<string, ProxyOptions> = createProxyItem(serviceConfig, enableLog);

  serviceConfig.other?.forEach(item => {
    Object.assign(proxy, createProxyItem(item, enableLog));
  });

  return proxy;
}

/**
 * Use `/proxy-default` for the main service and `/proxy-<key>` for named services.
 *
 * 主服务使用 `/proxy-default`，具名服务使用 `/proxy-<key>`。
 */
export function createAdminViteProxyPattern(key?: string) {
  if (!key) return '/proxy-default';

  return `/proxy-${key}`;
}

function createProxyItem(item: AdminViteServiceConfigItem, enableLog: boolean) {
  const proxy: Record<string, ProxyOptions> = {};

  proxy[item.proxyPattern] = {
    changeOrigin: true,
    configure: (_proxy: HttpProxy.ProxyServer, options: ProxyOptions) => {
      _proxy.on('proxyReq', (_proxyReq, req) => {
        if (!enableLog) return;

        // Vite has already rewritten the path. Restore the prefix only for the local URL in the log.
        // 此时 Vite 已重写路径，只有记录本地请求地址时才需要补回代理前缀。
        const requestUrl = `${lightBlue('[proxy url]')}: ${bgYellow(` ${req.method} `)} ${green(`${item.proxyPattern}${req.url}`)}`;
        const proxyUrl = `${lightBlue('[real request url]')}: ${green(`${options.target}${req.url}`)}`;

        process.stdout.write(`${requestUrl}\n${proxyUrl}\n`);
      });
      _proxy.on('error', (_err, req) => {
        if (!enableLog) return;

        process.stdout.write(`${bgRed(`Error: ${req.method} `)} ${green(`${options.target}${req.url}`)}\n`);
      });
    },
    rewrite: path => rewriteProxyPath(path, item.proxyPattern),
    target: item.baseURL
  };

  return proxy;
}

function rewriteProxyPath(path: string, proxyPattern: string) {
  if (!path.startsWith(proxyPattern)) return path;

  return path.slice(proxyPattern.length);
}

/**
 * Accept a service map directly or parse a JSON5 string with optional surrounding backticks.
 *
 * 直接接收服务地址映射，或解析可用反引号包裹的 JSON5 字符串。
 */
function resolveOtherServiceBaseURL(otherServiceBaseURL: ServiceBaseURLMap | string | undefined) {
  if (!otherServiceBaseURL) return {};

  if (typeof otherServiceBaseURL === 'object') return otherServiceBaseURL;

  const json = otherServiceBaseURL.trim().replace(/^`/, '').replace(/`$/, '').trim();

  try {
    const value = json5.parse(json) as unknown;

    if (isServiceBaseURLMap(value)) return value;
  } catch {
    // Report syntax errors and invalid map values through the same fallback.
    // 语法错误和映射值类型错误统一在下方处理。
  }

  process.stderr.write('VITE_OTHER_SERVICE_BASE_URL is not a valid json5 string\n');

  return {};
}

function isServiceBaseURLMap(value: unknown): value is ServiceBaseURLMap {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;

  return Object.values(value).every(item => typeof item === 'string');
}
