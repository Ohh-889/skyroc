// oxlint-disable unicorn/require-module-specifiers
/**
 * Shared types and utilities in the Api.Common namespace.
 *
 * 命名空间 Api.Common
 *
 * 通用类型和工具类型
 */
declare global {
  namespace Api.Common {
    /** Common pagination parameters. 分页通用参数 */
    interface PaginatingCommonParams {
      /** Current page number. 当前页码 */
      current: number;
      /** Number of records per page. 每页条数 */
      size: number;
      /** Total record count. 总条数 */
      total: number;
    }

    /** Shared fields for paginated results. 分页查询列表数据的通用参数 */
    interface PaginatingQueryRecord<T = any> extends PaginatingCommonParams {
      /** List of records. 数据列表 */
      records: T[];
    }

    /** Common search parameters. 通用搜索参数 */
    type CommonSearchParams = Pick<Api.Common.PaginatingCommonParams, 'current' | 'size'>;

    /**
     * Status codes are "1" for enabled and "2" for disabled.
     *
     * 启用状态
     *
     * - "1": 启用
     * - "2": 禁用
     */
    type EnableStatus = '1' | '2';

    /** Common record fields. 通用记录类型 */
    type CommonRecord<T = any> = {
      /** Record creator. 创建人 */
      createBy: string;
      /** Creation time. 创建时间 */
      createTime: string;
      /** Record ID. 记录 ID */
      id: number;
      /** Record status. 记录状态 */
      status: EnableStatus | null;
      /** Last editor. 更新人 */
      updateBy: string;
      /** Last update time. 更新时间 */
      updateTime: string;
    } & T;
  }
}

export {};
