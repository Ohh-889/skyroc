import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';

/** Display settings for the build timestamp. 构建时间的显示设置。 */
export interface GetBuildTimeOptions {
  /** Day.js format, defaulting to `YYYY-MM-DD HH:mm:ss`. Day.js 格式，默认为 `YYYY-MM-DD HH:mm:ss`。 */
  format?: string;

  /** IANA time zone, defaulting to `Asia/Shanghai`. IANA 时区，默认为 `Asia/Shanghai`。 */
  timezone?: string;
}

/** Format the current time in the configured time zone. 按指定时区和格式生成当前构建时间。 */
export function getBuildTime(options: GetBuildTimeOptions = {}) {
  const { format = 'YYYY-MM-DD HH:mm:ss', timezone: timezoneName = 'Asia/Shanghai' } = options;

  dayjs.extend(utc);
  dayjs.extend(timezone);

  return dayjs.tz(Date.now(), timezoneName).format(format);
}
