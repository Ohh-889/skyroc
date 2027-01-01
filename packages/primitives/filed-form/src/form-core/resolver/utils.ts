/* eslint-disable consistent-return */

/**
 * Utility functions for form validation resolver Provides helper functions to transform validation issues and create
 * generic resolvers
 */

import { type NamePath, isUnderPrefix, keyOfName } from '@skyroc/utils';
import type { AllPathsKeys } from '@skyroc/utils/type';
import type { Action, Middleware } from '../middleware';
import type { StandardSchemaV1NormalizedIssue } from './standard';

/**
 * Converts an array of validation issues into entries format Groups issues by field path and collects error messages
 * for each field
 */
export function toEntries<Values = any>(issues: StandardSchemaV1NormalizedIssue[]): [AllPathsKeys<Values>, string[]][] {
  // Create a map to group error messages by field path
  const map = new Map<string, string[]>();
  for (const { message, path } of issues) {
    // Convert path array to dot-notation string key
    const k = keyOfName(path);

    // Get existing messages for this field or create new array
    const arr = map.get(k) || [];
    arr.push(message);
    map.set(k, arr);
  }
  // Convert map to array of entries with proper typing
  return Array.from(map.entries()) as [AllPathsKeys<Values>, string[]][];
}

/**
 * Dispatches validation issues to the form state Converts issues to entries format and triggers setExternalErrors
 * action
 */
export function dispatchIssues<Values = any>(
  dispatch: (a: Action<Values>) => void,
  issues: StandardSchemaV1NormalizedIssue[]
) {
  // Convert issues to field entries format
  const entries = toEntries<Values>(issues);

  // Dispatch action to update form errors
  dispatch({ entries, type: 'setExternalErrors' });
}

/**
 * Records the resets that happen while async validations run, so that outdated results are not written back
 *
 * 记录异步校验期间发生的重置，避免写回过期的结果
 */
export function createResetTracker() {
  const running = new Set<string[]>();

  return {
    /** Records a reset; no names means the whole form / 记录一次重置，不传名称表示整个表单 */
    reset: (names: readonly NamePath[] = []) => {
      // Every key is under the empty prefix / 所有 key 都在空前缀之下
      const keys = names.length > 0 ? names.map(keyOfName) : [''];

      running.forEach(resets => resets.push(...keys));
    },
    /** Starts recording for one validation / 为一次校验开始记录 */
    start: () => {
      const resets: string[] = [];
      running.add(resets);

      return {
        /** Whether the whole form was reset / 整个表单是否被重置过 */
        isFormReset: () => resets.includes(''),
        /** Whether the field was reset / 该字段是否被重置过 */
        isReset: (key: string) => resets.some(name => isUnderPrefix(key, name)),
        stop: () => running.delete(resets)
      };
    }
  };
}

/** Creates a generic validation resolver middleware Handles both single field validation and multiple fields validation */
export function createGenericResolver<Values = any>(
  validate: (state: Values, name?: string | string[]) => Promise<StandardSchemaV1NormalizedIssue[]>
): Middleware<Values> {
  const tracker = createResetTracker();

  return ({ dispatch, getState }) =>
    next =>
    async action => {
      if (action.type === 'reset') tracker.reset(action.names as NamePath[] | undefined);

      // Only handle validation actions, pass through others
      if (action.type !== 'validateField' && action.type !== 'validateFields') {
        return next(action);
      }

      // Get current form state for validation
      const state = getState();
      const resets = tracker.start();

      try {
        // Handle single field validation
        if (action.type === 'validateField') {
          // Convert field name to dot-notation string
          const name = keyOfName(action.name) as AllPathsKeys<Values>;
          // Run validation for the specific field
          const issues = await validate(state, name);

          // The result belongs to the values before the reset / 结果对应的是重置前的值
          if (resets.isReset(name)) return false;

          // Filter issues to only include ones for this specific field
          const filtered = issues.filter(it => it.path.join('.') === name);

          if (filtered.length > 0) {
            // Dispatch validation errors if any found
            dispatchIssues(dispatch, filtered);
          } else {
            // Clear errors for this field if validation passed
            dispatch({ entries: [[name, []]], type: 'setExternalErrors' });
          }

          return filtered.length === 0;
        }

        // Handle multiple fields validation
        const names = action.name?.length ? action.name.map(keyOfName) : undefined;
        // Run validation for all specified fields (or all fields if none specified)
        const issues = await validate(state, names);

        if (resets.isFormReset()) return false;

        if (names) {
          // The schema checks the whole form: only report the requested fields, and clear the ones that pass now
          // schema 会校验整个表单：只上报请求的字段，并清除其中已通过的字段的错误
          const errors = new Map<string, string[]>(toEntries(issues));
          const entries = names
            .filter(name => !resets.isReset(name))
            .map(name => [name, errors.get(name) ?? []] as [AllPathsKeys<Values>, string[]]);

          // An empty array would clear every error / 空数组会清除全部错误
          if (entries.length > 0) dispatch({ entries, type: 'setExternalErrors' });

          return entries.length === names.length && entries.every(([, messages]) => messages.length === 0);
        }

        // Empty entries clear every error, so that fields that pass now do not keep an old one
        // 空数组会清除全部错误，避免已通过的字段残留旧错误
        dispatch({ entries: [], type: 'setExternalErrors' });

        const current = issues.filter(issue => !resets.isReset(keyOfName(issue.path)));
        if (current.length > 0) dispatchIssues(dispatch, current);

        return issues.length === 0;
      } finally {
        resets.stop();
      }
    };
}
