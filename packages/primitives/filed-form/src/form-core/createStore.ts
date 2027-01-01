/* eslint-disable no-continue */
/* eslint-disable max-params */
/* eslint-disable no-plusplus */
/* eslint-disable no-nested-ternary */
/* eslint-disable complexity */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-bitwise */

import {
  type NamePath,
  type PathTuple,
  assign,
  collectDeepKeys,
  deepGet,
  deepSet,
  deepUnset,
  isArray,
  isEqual,
  isNil,
  isPlainObject,
  isUnderPrefix,
  keyOfName,
  microtask,
  toArray
} from '@skyroc/utils';
import { type ChangeMask, ChangeTag } from './event';
import { anyOn, isOn } from './flag-set';
import type { Action, ArrayOpArgs, Middleware, ValidateFieldsOptions } from './middleware';
import { compose } from './middleware';
import type { StandardSchemaV1NormalizedIssue } from './resolver/standard';
import { createResetTracker, toEntries } from './resolver/utils';
import type { Callbacks, FieldEntity, Meta, Store, StoreValue } from './types';
import { type ValidateMessages, defaultValidateMessages } from './validate';
import { runRulesWithMode } from './validation';
import type { Rule, ValidateOptions } from './validation';

/** Listener type definition for form state changes */
type Listener = {
  cb: (value: StoreValue, key: string, all: Store, fired: ChangeMask) => void;
  mask: ChangeMask;
};

/**
 * A debounced validation that has not started yet
 *
 * 等待防抖、尚未开始的校验
 */
type PendingValidation = {
  /** Whether a caller asked for all rules, not only those of a trigger / 是否有调用方要求执行全部规则，而不只是某个事件的规则 */
  allRules: boolean;
  /** Settles the promises of every caller waiting for the result / 让所有等待结果的调用方得到结果 */
  resolvers: ((result: boolean | Promise<boolean>) => void)[];
  /** Debounce timer / 防抖定时器 */
  timer: ReturnType<typeof setTimeout>;
};

/**
 * A validation whose rules are running
 *
 * 规则正在执行的校验
 */
type RunningValidation = Pick<PendingValidation, 'allRules' | 'resolvers'>;

export type ArrayField = {
  id: number;
  keys: number[];
};

/** Ids of effects, which share the registry of computed fields / effect 的 id 前缀，它与计算字段共用注册表 */
const EFFECT_ID_PREFIX = '__effect_';

/** Checks if a validation rule should be triggered based on the provided trigger */
const matchTrigger = (rule: Rule, trig?: string | string[]) => {
  const list = toArray(rule.validateTrigger);

  if (!list.length) return true;

  const trigList = toArray(trig);

  return trigList.some(t => list.includes(t));
};

/** Extracts values from a Map based on provided field names */
function getValueByNames<T>(source: Map<string, T>, names?: NamePath[]): Record<string, T> {
  const keys = names?.length ? names.map(keyOfName) : Array.from(source.keys());

  return Object.fromEntries(keys.map(k => [k, source.get(k)!]));
}

/** Checks if any field in the provided names has a flag set in the bucket */
function getFlag(bucket: Set<string>, names?: NamePath[]) {
  if (!names || names.length === 0) {
    return bucket.size > 0;
  }

  return anyOn(bucket, names);
}

/** Moves an array element from one index to another */
function move<T>(arr: T[], from: number, to: number): T[] {
  const clone = arr.slice();
  const item = clone.splice(from, 1)[0];
  clone.splice(to, 0, item);
  return clone;
}

/**
 * FormStore class - Core form state management implementation Handles form state, validation, field registration, and
 * state subscriptions
 */
class FormStore {
  // ------------------------------------------------
  // Fields (State & registries)
  // ------------------------------------------------
  /** Main form state store */
  private _store: Store = {};
  /** Initial form values store */
  private _initial: Store = {};
  /** Registry of field entities */
  private _fieldEntities: FieldEntity[] = [];
  /** Listeners of the currently mounted fields, by field name */
  private _mountedFields = new Map<string, Set<Listener>>();

  private arrayKeyMap = new Map<string, ArrayField>();

  /** Form lifecycle callbacks */
  private _callbacks: Callbacks = {};
  /** Validation message templates */
  private _validateMessages: ValidateMessages = defaultValidateMessages;

  // Status tracking sets
  /** Set of fields that have been touched by user interaction */
  private _touched = new Set<string>();
  /** Set of fields whose values differ from initial values */
  private _dirty = new Set<string>();
  /** Set of fields currently undergoing validation */
  private _validating = new Set<string>();
  /** Set of fields that have completed validation */
  private _validated = new Set<string>();

  /** Map of field validation errors */
  private _errors = new Map<string, string[]>();
  /** Map of field validation warnings */
  private _warnings = new Map<string, string[]>();
  /** Map of field validation rules */
  private _rules = new Map<string, Rule[]>();

  // Validation control
  /** Token map for managing concurrent validations */
  private _validateToken = new Map<string, number>();
  /** Debounced validations that have not started yet, by field name */
  private _pendingValidations = new Map<string, PendingValidation>();
  /** Validations whose rules are running, by field name */
  private _runningValidations = new Map<string, RunningValidation>();

  // Subscription management
  /** Exact match subscribers */
  private _exactListeners = new Map<string, Set<Listener>>();
  /** Prefix match subscribers (for nested fields) */
  private _prefixListeners = new Map<string, Set<Listener>>();

  // Change batching
  /** Pending changes for batch processing */
  private _pending = new Map<string, ChangeMask>();
  /** Flag indicating if a flush is scheduled */
  private _flushScheduled = false;

  // Transaction management
  /** Current transaction depth */
  private _txDepth = 0;
  /** Pending changes within current transaction */
  private _txPending = new Map<string, ChangeMask>();

  /** Middleware stack for form operations */
  private _middlewares: Middleware[] = [];

  /** Schema-level validator registered by resolveSchema middleware */
  private _schemaValidator:
    | ((state: Store, name?: string | string[]) => Promise<StandardSchemaV1NormalizedIssue[]>)
    | null = null;

  // Computed field management
  /** Registry of computed fields and their dependencies */
  private _computed = new Map<
    string,
    {
      /** Computation function that takes a getter and full store */
      compute: (get: (k: string) => any, all: Store) => any;
      /** List of dependency keys */
      deps: string[];
    }
  >();
  /** Reverse index mapping dependency keys to computed fields */
  private _depIndex = new Map<string, Set<string>>();

  // Field visibility management
  /** Set of disabled field keys */
  private _disabledKeys = new Set<string>();
  /** Set of hidden field keys */
  private _hiddenKeys = new Set<string>();

  /** Flag to preserve field values after unmount */
  private _preserve = false;

  /** Resets that happen while a submit validates / 提交校验期间发生的重置 */
  private _resetTracker = createResetTracker();

  private _submitCount = 0;
  private _isSubmitting = false;
  private _isSubmitted = false;
  private _isSubmitSuccessful = false;

  /**
   * Listeners for form-level state that is not tied to a field (e.g. `isSubmitting`)
   *
   * 不属于任何字段的表单级状态（如 `isSubmitting`）的监听
   */
  private _formStateListeners = new Set<() => void>();

  constructor() {
    this.rebindMiddlewares();
  }

  // ------------------------------------------------
  // Configuration and Callback Management
  // ------------------------------------------------
  /** Determines if field values should be preserved based on field and global settings */
  private isMergedPreserve = (fieldPreserve?: boolean) => {
    return fieldPreserve ?? this._preserve;
  };

  /** Sets form lifecycle callbacks */
  private setCallbacks = (c: Callbacks) => {
    this._callbacks = c || {};
  };

  /** Sets validation message templates */
  private setValidateMessages = (m: ValidateMessages) => {
    this._validateMessages = assign(defaultValidateMessages, m);
  };

  /** Sets global preserve flag for field values */
  private setPreserve = (preserve: boolean) => {
    this._preserve = preserve;
  };

  /** Registers a schema-level validator for use during submit */
  private setSchemaValidator = (
    validator: (state: Store, name?: string | string[]) => Promise<StandardSchemaV1NormalizedIssue[]>
  ) => {
    this._schemaValidator = validator;
  };

  // ------------------------------------------------
  // Middleware and Action Dispatch System
  // ------------------------------------------------
  /** Adds a new middleware to the middleware stack; returns a function that removes it / 添加中间件，返回移除它的函数 */
  private use = (mw: Middleware) => {
    this._middlewares.push(mw);
    this.rebindMiddlewares();

    let active = true;

    return () => {
      if (!active) return;
      active = false;

      this._middlewares.splice(this._middlewares.indexOf(mw), 1);
      this.rebindMiddlewares();
    };
  };

  /**
   * Rebuilds the middleware chain and updates dispatch function Creates a new dispatch function composed of all
   * middlewares
   */
  private rebindMiddlewares = () => {
    const api = {
      dispatch: (a: Action) => this.dispatch(a),
      getState: () => this._store
    };

    const chain = this._middlewares.map(m => m(api));

    this.dispatch = compose(...chain)(this.baseDispatch);
  };

  // Action Dispatch System
  /** Base dispatch function that handles all form actions */
  private baseDispatch = (a: Action) => {
    switch (a.type) {
      case 'setFieldValue':
        return this.setFieldValue(a.name, a.value, a.validate);
      case 'setFieldsValue':
        return this.setFieldsValue(a.values, a.validate);
      case 'reset':
        return this.resetFields(a.names || []);
      case 'validateField':
        return this.validateField(a.name, a.opts);
      case 'validateFields':
        return this.validateFields(a.name, a.opts);
      case 'arrayOp':
        return this.arrayOp(a.name, a.args);
      case 'setExternalErrors': {
        const { entries } = a;

        return this.transaction(() => {
          if (entries.length === 0) {
            // ✅ Empty array means all validation passed, clear all errors
            this._errors.clear();
            this.enqueueNotify(
              Array.from(this._fieldEntities, e => e.name as string),
              ChangeTag.Errors
            );
          } else {
            const changed: string[] = [];
            entries.forEach(([k, errs]: [string, string[]]) => {
              if (errs && errs.length) {
                this._errors.set(k, errs);
              } else {
                this._errors.delete(k);
              }
              changed.push(k);
            });
            if (changed.length) {
              this.enqueueNotify(changed, ChangeTag.Errors);
            }
          }
        });
      }

      default:
        // No action matched, skip processing
        return undefined;
    }
  };

  /** Enhanced dispatch function that processes actions through middleware chain */
  private dispatch = (a: Action) => this.baseDispatch(a);

  // ------------------------------------------------
  // Store and Initial Values Management
  // ------------------------------------------------
  /** Updates the main form state store */
  private updateStore = (nextStore: Store) => {
    this._store = nextStore;
  };

  /** Sets initial form values and updates current store */
  private setInitialValues = (values: Store = {}) => {
    this._initial = values;

    const nextStore = assign(this._initial, this._store);

    this.updateStore(nextStore);
  };

  /** Gets current form state including validation status */
  private getFormState = () => {
    const errors = Object.fromEntries(this._errors);
    const warnings = Object.fromEntries(this._warnings);

    const dirtyFields = Object.fromEntries(Array.from(this._dirty).map(k => [k, true]));

    const touchedFields = Object.fromEntries(Array.from(this._touched).map(k => [k, true]));

    const validatingFields = Object.fromEntries(Array.from(this._validating).map(k => [k, true]));

    const validatedFields = Object.fromEntries(Array.from(this._validated).map(k => [k, true]));

    return {
      dirtyFields,
      // meta maps
      errors,

      initialValues: this._initial,
      // booleans
      isDirty: this._dirty.size > 0,
      isSubmitSuccessful: this._isSubmitSuccessful,
      isSubmitted: this._isSubmitted,
      isSubmitting: this._isSubmitting,
      isValid: Array.from(this._errors.values()).every(arr => !arr?.length),

      isValidating: this._validating.size > 0,
      // counters
      submitCount: this._submitCount,
      touchedFields,
      validatedFields,
      validatingFields,
      // raw values
      values: this._store,

      warnings
    };
  };

  /** Gets initial value for a field */
  private getInitialValue = (name: NamePath) => {
    return deepGet(this._initial, keyOfName(name));
  };

  /**
   * Recomputes computed fields after a reset. Effects do not run: they react to edits, and could overwrite the values
   * that were just restored.
   *
   * 重置后重新计算计算字段。不执行 effect：它响应的是编辑，可能覆盖刚恢复的值。
   */
  private recomputeAfterReset = (keys: string[]) => {
    const targets = new Set([...keys.filter(key => this._computed.has(key)), ...this.collectDependents(keys)]);

    this.recomputeTargets(Array.from(targets).filter(id => !id.startsWith(EFFECT_ID_PREFIX)));
  };

  /** Resets specified fields to their initial values and clears their states */
  private resetFields = (names: NonNullable<NamePath>[]) => {
    const masks =
      ChangeTag.Reset |
      ChangeTag.Value |
      ChangeTag.Touched |
      ChangeTag.Dirty |
      ChangeTag.Errors |
      ChangeTag.Warnings |
      ChangeTag.Validating |
      ChangeTag.Validated;

    this._resetTracker.reset(names);

    if (names.length === 0) {
      this.updateStore(this._initial);

      // Clear all meta state
      this._touched.clear();
      this._dirty.clear();
      this._errors.clear();
      this._warnings.clear();
      this._validating.clear();
      this._validated.clear();
      this.discardAllValidations();

      this.recomputeAfterReset(Array.from(this._computed.keys()));

      // The results computed from the initial values are not edits
      // 由初始值计算出的结果不算修改
      this._touched.clear();
      this._dirty.clear();

      this.enqueueNotify([], masks);
      return;
    }

    const keys: string[] = [];
    let nextStore = this._store;

    for (const n of names) {
      const key = keyOfName(n);
      const initialValue = deepGet(this._initial, key);

      const childKeys = collectDeepKeys(initialValue, key);

      // Registered child fields without an initial value are not part of `_initial`
      // 没有初始值的已注册子字段不在 `_initial` 中，需要单独收集
      const childFieldKeys = this._fieldEntities.map(e => e.name as string).filter(k => isUnderPrefix(k, key));

      // Collect parent field + its child fields together
      const allKeys = new Set([key, ...childKeys, ...childFieldKeys]);

      for (const subKey of allKeys) {
        // Reset meta state
        this._touched.delete(subKey);
        this._dirty.delete(subKey);
        this._errors.delete(subKey);
        this._warnings.delete(subKey);
        this._validating.delete(subKey);
        this._validated.delete(subKey);
        this.discardValidation(subKey, false);

        keys.push(subKey);
      }

      // Update only the requested parent field while keeping unrelated values intact.
      nextStore = deepSet(nextStore, key, initialValue);
    }

    this.updateStore(nextStore);

    this.enqueueNotify(keys, masks);

    this.recomputeAfterReset(keys);
  };

  // ------------------------------------------------
  // Field Registration and Visibility Control
  // ------------------------------------------------

  /** Lists that contain the key, as the list name and the index of the item */
  private getParentLists = (key: string) => {
    const lists: { index: number; name: string }[] = [];

    for (const name of this.arrayKeyMap.keys()) {
      if (key === name || !isUnderPrefix(key, name)) continue;

      const index = Number(key.slice(name.length + 1).split('.')[0]);

      if (Number.isInteger(index)) lists.push({ index, name });
    }

    return lists;
  };

  /** Whether the key belongs to a list item that does not exist in the source */
  private isMissingListItem = (source: Store, key: string) => {
    return this.getParentLists(key).some(({ index, name }) => {
      const list: unknown = deepGet(source, name);

      return !isArray(list) || index >= list.length;
    });
  };

  /** Adds a field entity and writes its initial value, without listening to changes */
  private initField = (entity: FieldEntity) => {
    const name = keyOfName(entity.name);

    if (this._fieldEntities.some(e => e.name === name)) return;

    this._fieldEntities.push({
      ...entity,
      name
    });

    // Without its own initial value a field must leave the store alone: it may mount after its value was
    // written (an inserted list item, a setFieldValue call), and that value has to survive.
    // 字段自身没有初始值时不能写 store：它可能在值写入之后才挂载（列表新增项、setFieldValue），这个值必须保留。
    if (!isNil(this.getInitialValue(name)) || isNil(entity.initialValue)) return;

    if (isNil(this.getFieldValue(name))) {
      this.updateStore(deepSet(this._store, name, entity.initialValue));
    }

    // An item added later is not part of the initial list, otherwise a reset would bring it back
    // 后来新增的列表项不属于初始列表，否则重置后它还会出现
    if (!this.isMissingListItem(this._initial, name)) {
      this._initial = deepSet(this._initial, name, entity.initialValue);
    }
  };

  /** Registers a mounted field: sets up its initial state and listens to its changes */
  private registerField = (entity: FieldEntity) => {
    const name = keyOfName(entity.name);

    const preserve = this.isMergedPreserve(entity.preserve);

    this.initField(entity);

    const listener: Listener = {
      cb: entity.changeValue,
      mask: ChangeTag.Value | ChangeTag.Disabled | ChangeTag.Hidden
    };

    let mounted = this._mountedFields.get(name);

    if (!mounted) {
      mounted = new Set();
      this._mountedFields.set(name, mounted);

      // Rules of the field that used this name before
      // 之前使用该名称的字段留下的规则
      this._rules.delete(name);
    }

    mounted.add(listener);

    const listeners = this._exactListeners.get(name) ?? new Set();

    listeners.add(listener);
    this._exactListeners.set(name, listeners);

    return () => {
      // Only remove this listener: watchers and other fields may listen to the same name
      // 只移除自己的监听：watch 或其他字段可能也在监听同一个名称
      const current = this._exactListeners.get(name);

      current?.delete(listener);
      if (current?.size === 0) this._exactListeners.delete(name);

      mounted.delete(listener);
      if (mounted.size === 0 && this._mountedFields.get(name) === mounted) this._mountedFields.delete(name);

      // When rows move, the field of another row takes over this name later in the same commit.
      // Wait for it, so its value and state are not cleared.
      // 行移动时，另一行的字段会在同一次提交中接管该名称；等它注册完再判断，避免清掉它的值和状态。
      //
      // The same goes for StrictMode, which unmounts and remounts the field at once: a field that does not preserve its
      // value would lose its initial value.
      // StrictMode 会立即卸载并重新挂载字段，同样需要等待，否则不保留值的字段会丢失初始值。
      if (!preserve || this.getParentLists(name).length > 0) {
        microtask(() => this.releaseField(name, preserve));
      } else {
        this.releaseField(name, preserve);
      }
    };
  };

  /** Clears what an unmounted field leaves behind, unless another mounted field uses the name */
  private releaseField = (name: string, preserve: boolean) => {
    if (this._mountedFields.has(name)) return;

    // `preserve` only keeps the value: a field the user cannot see must not be validated on submit
    // `preserve` 只保留值：用户看不到的字段不能在提交时参与校验
    this._fieldEntities = this._fieldEntities.filter(e => e.name !== name);
    this._rules.delete(name);

    if (this.isMissingListItem(this._store, name)) {
      this.arrayKeyMap.delete(name);
    } else if (!preserve) {
      this._initial = deepUnset(this._initial, name);
      this._store = deepUnset(this._store, name);
      this.arrayKeyMap.delete(name);
    }

    // An unmounted field no longer takes part in validation, so it must not fail a submit that waits for it
    // 已卸载的字段不再参与校验，不能让正在等待它的提交失败
    this.discardValidation(name, true);

    this._errors.delete(name);
    this._warnings.delete(name);
    this._touched.delete(name);
    this._dirty.delete(name);
    this._validating.delete(name);
    this._validated.delete(name);
  };

  /** Sets the disabled state of a field */
  private setDisabled = (name: NamePath, disabled: boolean) => {
    const k = keyOfName(name);

    const before = this._disabledKeys.has(k);
    if (before === disabled) return; // Unchanged, avoid a redundant notification / 状态没变，避免多余通知

    disabled ? this._disabledKeys.add(k) : this._disabledKeys.delete(k);

    this.enqueueNotify([k], ChangeTag.Disabled);
  };

  /** Sets the hidden state of a field */
  private setHidden = (name: NamePath, hidden: boolean) => {
    const k = keyOfName(name);

    const before = this._hiddenKeys.has(k);
    if (before === hidden) return; // Unchanged / 状态没变

    hidden ? this._hiddenKeys.add(k) : this._hiddenKeys.delete(k);

    this.enqueueNotify([k], ChangeTag.Hidden);
  };

  /** Checks if a field is disabled */
  private isDisabled = (name: NamePath) => {
    return this._disabledKeys.has(keyOfName(name));
  };

  /** Checks if a field is hidden */
  private isHidden = (name: NamePath) => {
    return this._hiddenKeys.has(keyOfName(name));
  };

  // ------------------------------------------------
  // Computed Fields Management
  // ------------------------------------------------
  /** Internal helper to register a reactive node (computed/effect) with dependencies and a compute function */
  private _registerReactive(id: string, deps: NamePath[], compute: (get: (n: NamePath) => any, all: Store) => any) {
    const depKeys = deps.map(keyOfName);

    this._computed.set(id, {
      compute: (getKey, all) => compute(n => getKey(keyOfName(n)), all),
      deps: depKeys
    });

    depKeys.forEach(d => {
      if (!this._depIndex.has(d)) this._depIndex.set(d, new Set());
      this._depIndex.get(d)!.add(id);
    });

    return () => {
      this._computed.delete(id);
      depKeys.forEach(d => this._depIndex.get(d)?.delete(id));
    };
  }

  /**
   * Registers a computed field with its dependencies. - Computes the next value using the provided function. - Writes
   * the result back into the store. - Returns an unregister function to remove this computed field and its dependency
   * links.
   */
  private registerComputed = (
    name: NamePath,
    deps: NamePath[],
    compute: (get: (n: NamePath) => any, all: Store) => any
  ) => {
    const id = keyOfName(name);
    return this._registerReactive(id, deps, (getKey, all) => {
      const next = compute(getKey, all);
      this.setFieldValue(id, next); // computed writes back to the store
      return next;
    });
  };

  /**
   * Registers a reactive side-effect that runs when dependencies change. - Does not write to the store. - Returns an
   * unregister function to remove this effect and its dependency links.
   */
  private registerEffect = (deps: NamePath[], effect: (get: (n: NamePath) => any, all: Store) => void) => {
    const id = `${EFFECT_ID_PREFIX}${Math.random().toString(36).slice(2)}`;
    return this._registerReactive(id, deps, (getKey, all) => {
      effect(getKey, all); // effect does not write to the store
    });
  };

  /** Finds all computed fields affected by changes in source fields */
  private collectDependents(changedKeys: string[]): string[] {
    const out = new Set<string>();
    const q = [...changedKeys];
    while (q.length) {
      const k = q.shift()!;
      const deps = this._depIndex.get(k);
      if (!deps) continue;
      for (const t of deps) {
        if (!out.has(t)) {
          out.add(t);
          // A computed target may also be a dependency of others; continue propagation
          q.push(t);
        }
      }
    }
    return Array.from(out);
  }

  /** Recomputes computed fields in dependency order */
  private recomputeTargets(targetKeys: string[]) {
    if (!targetKeys.length) return;
    const getKey = (k: string) => deepGet(this._store, keyOfName(k));
    const topo: string[] = [];
    // Simple Kahn approach: advance by dependency levels to avoid cycles causing infinite loops (in cycles, run at most N rounds)
    const seen = new Set<string>();
    const maxRounds = Math.max(1, this._computed.size);
    let rounds = 0;
    let frontier = new Set(targetKeys);
    while (frontier.size && rounds < maxRounds) {
      const next = new Set<string>();
      for (const k of frontier) {
        if (seen.has(k)) continue;
        const def = this._computed.get(k);
        if (!def) continue;
        // If its dependency is also in the target set, defer to next round
        // eslint-disable-next-line no-loop-func
        const depsInFrontier = def.deps.some(d => frontier.has(d) && d !== k);

        if (depsInFrontier) {
          next.add(k);
          continue;
        }
        topo.push(k);
        seen.add(k);
      }
      // Unprocessed items go to the next round
      for (const k of frontier) if (!seen.has(k)) next.add(k);
      frontier = next;
      rounds += 1;
    }
    // Execute: use a transaction to merge into a single flush
    this.transaction(() => {
      for (const k of topo) {
        const def = this._computed.get(k);
        if (!def) continue;
        const nextVal = def.compute(getKey, this._store);
        const prevVal = getKey(k);
        if (!isEqual(prevVal, nextVal)) {
          this.setFieldValue(keyOfName(k), nextVal);
        }
      }
    });
  }

  // ------------------------------------------------
  // Form Values Management
  // ------------------------------------------------
  private getFieldValue = (name: NamePath) => deepGet(this._store, name);

  private getFieldsValue = (names: NamePath[]) => {
    if (!names || names.length === 0) return this._store;

    // Nested like the form values, so `getFieldsValue(['info.age'])` is read as `result.info.age`. Parents of a missing
    // value still exist, so reading it gives `undefined` instead of throwing.
    // 与表单值一样是嵌套结构，`getFieldsValue(['info.age'])` 用 `result.info.age` 读取。没有值时父级仍然存在，读到 `undefined` 而不会报错。
    return names.reduce<Store>((acc, n) => deepSet(acc, keyOfName(n), deepGet(this._store, keyOfName(n))), {});
  };

  /**
   * Paths below the key that someone uses (fields, subscribers, dependencies) and whose value differs between the
   * stores
   *
   * Key 之下被使用（字段、订阅、依赖）且在两份 store 中值不同的路径
   */
  private getChangedChildren = (key: string, before: Store, after: Store) => {
    const used = new Set([...this.getFieldNames(), ...this._exactListeners.keys(), ...this._depIndex.keys()]);

    return Array.from(used).filter(
      k => k !== key && isUnderPrefix(k, key) && !isEqual(deepGet(before, k), deepGet(after, k))
    );
  };

  /** Updates the state of changed children and notifies them / 更新值有变化的子路径的状态并通知 */
  private notifyChildren = (keys: string[]) => {
    const fieldNames = new Set(this.getFieldNames());

    keys.forEach(k => {
      const mask = fieldNames.has(k)
        ? this.updateMetaState(k, this.getFieldValue(k), this.getInitialValue(k))
        : ChangeTag.Value;

      this.enqueueNotify([k], mask);
    });
  };

  private setFieldsValue = (values: Store, validate = false) => {
    if (!values) return;

    this.transaction(() => {
      const changedKeys: string[] = [];

      const walk = (node: any, path: string[] = []) => {
        if (isArray(node)) {
          node.forEach((item, i) => walk(item, [...path, String(i)]));
          return;
        }

        // Strings, Date, File and the like are values without child fields
        // 字符串、Date、File 等是完整的值，没有子字段
        if (path.length > 0 && !isPlainObject(node)) return;

        Object.keys(node).forEach(k => {
          const childPath = [...path, k];
          const key = keyOfName(childPath);
          const v = node[k];

          changedKeys.push(key);

          // ===== Maintain state and notify per key =====
          const initV = this.getInitialValue(key);
          const mask = this.updateMetaState(key, v, initV);
          this.enqueueNotify([key], mask);

          walk(v, childPath);
        });
      };

      walk(values);

      // 1. Update store
      const before = this._store;
      this.updateStore(assign(before, values));

      // Children missing from `values`, such as those of rows dropped by a shorter array
      // `values` 中没有的子路径，例如数组变短后被去掉的行
      const walked = new Set(changedKeys);
      const children = Object.keys(values)
        .flatMap(k => this.getChangedChildren(k, before, this._store))
        .filter(k => !walked.has(k));

      this.notifyChildren(children);
      const affectedKeys = [...changedKeys, ...children];

      // 2. Callback
      this._callbacks.onValuesChange?.(values, this._store);
      this.triggerOnFieldsChange(affectedKeys);

      // 3. Recompute dependencies
      const affected = this.collectDependents(affectedKeys);
      this.recomputeTargets(affected);

      // 4. Batch validate
      if (validate) {
        this.dispatch({ name: changedKeys, type: 'validateFields' });
      }
    });
  };

  private setFieldValue = (name: string, value: StoreValue, validate = false) => {
    const key = keyOfName(name);

    const storeBefore = this._store;

    if (isEqual(deepGet(storeBefore, key), value)) return; // no change

    const initV = this.getInitialValue(key);

    // 1. Update store
    this.updateStore(deepSet(this._store, name, value));

    // 2. Update meta state (dirty/touched/validated)
    const mask = this.updateMetaState(key, value, initV);

    // 3. Notify subscribers
    this.enqueueNotify([name], mask);

    const children = this.getChangedChildren(key, storeBefore, this._store);
    this.notifyChildren(children);

    // 4. Execute callbacks
    this._callbacks.onValuesChange?.(deepSet({}, key, value), this._store);
    this.triggerOnFieldsChange([key, ...children]);

    // 5. Trigger dependency computation
    const affected = this.collectDependents([key, ...children]);
    this.recomputeTargets(affected);

    // 6. Validate immediately if requested
    if (validate) {
      this.dispatch({ name, type: 'validateField' });
    }
  };

  private updateMetaState = (key: string, value: StoreValue, initV: StoreValue): ChangeMask => {
    let mask = ChangeTag.Value;

    // touched
    if (!this._touched.has(key)) {
      this._touched.add(key);
      mask |= ChangeTag.Touched;
    }

    // dirty
    const wasDirty = this._dirty.has(key);
    const isDirty = !isEqual(value, initV);
    if (isDirty && !wasDirty) {
      this._dirty.add(key);
      mask |= ChangeTag.Dirty;
    } else if (!isDirty && wasDirty) {
      this._dirty.delete(key);
      mask |= ChangeTag.Dirty;
    }

    // Once value changes, validated becomes invalid
    if (this._validated.has(key)) {
      this._validated.delete(key);
    }

    return mask;
  };

  // ------------------------------------------------
  // Fields State (errors/touched/validating/warnings, selectors)
  // ------------------------------------------------
  private getFields = (names?: NamePath[]) => {
    let acc: Record<string, Meta<string, any>> = {};

    if (names && names.length !== 0) {
      for (const name of names) {
        acc = deepSet(acc, keyOfName(name), this.getField(name));
      }
    } else {
      for (const entity of this._fieldEntities) {
        acc = deepSet(acc, keyOfName(entity.name), this.getField(entity.name));
      }
    }

    return acc;
  };

  /** Names of all registered fields / 所有已注册字段的名称 */
  private getFieldNames = () => this._fieldEntities.map(e => e.name as string);

  private getField = (name: NamePath) => {
    const key = keyOfName(name);

    return {
      errors: this.getFieldError(key),
      name: key,
      touched: this.getFieldTouched(key),
      validated: this.getFieldValidated(key),
      validating: this.getFieldValidating(key),
      value: this.getFieldValue(key),
      warnings: this.getFieldWarning(key)
    };
  };

  // ===== FieldError =====
  private getFieldError = (name: NamePath) => this._errors.get(keyOfName(name)) || [];

  private getFieldsError = (names: NamePath[]) => getValueByNames(this._errors, names);

  // ===== FieldWarning =====
  private getFieldWarning = (name: NamePath) => this._warnings.get(keyOfName(name)) || [];

  private getFieldsWarning = (names: NonNullable<NamePath>[]) => getValueByNames(this._warnings, names);

  // ===== FieldValidating =====
  private getFieldsValidating = (names: NonNullable<NamePath>[]) => getFlag(this._validating, names);

  private getFieldValidating = (name: NamePath) => isOn(this._validating, name);

  // ===== FieldValidated =====
  private getFieldsValidated = (names: NonNullable<NamePath>[]) => getFlag(this._validated, names);

  private getFieldValidated = (name: NamePath) => isOn(this._validated, name);

  // ===== FieldTouched =====
  private getFieldsTouched = (names: NonNullable<NamePath>[]) => getFlag(this._touched, names);

  private getFieldTouched = (name: NamePath) => isOn(this._touched, name);

  // ===== Rules =====
  private setFieldRules = (name: NamePath, rules?: Rule[]) => {
    if (!rules) return;

    this._rules.set(keyOfName(name), rules);
  };

  /** Drops the result of a running validation, and gives its callers `result` instead / 作废执行中的校验，调用方改为得到 `result` */
  private discardRunningValidation = (key: string, result: boolean) => {
    this._validateToken.set(key, (this._validateToken.get(key) || 0) + 1);

    const running = this._runningValidations.get(key);

    this._runningValidations.delete(key);
    running?.resolvers.forEach(done => done(result));
  };

  /** Same as above, and also cancels a validation waiting for its debounce / 同上，并取消仍在等待防抖的校验 */
  private discardValidation = (key: string, result: boolean) => {
    const pending = this._pendingValidations.get(key);

    if (pending) {
      clearTimeout(pending.timer);
      this._pendingValidations.delete(key);
      pending.resolvers.forEach(done => done(result));
    }

    if (this._runningValidations.has(key)) this.discardRunningValidation(key, result);
  };

  private discardAllValidations = () => {
    const keys = new Set([...this._pendingValidations.keys(), ...this._runningValidations.keys()]);

    keys.forEach(key => this.discardValidation(key, false));
  };

  private validateField = async (name: NamePath, opts?: ValidateOptions): Promise<boolean> => {
    const key = keyOfName(name);

    const allRules = this._rules.get(key) || [];
    let rules = opts?.trigger ? allRules.filter(r => matchTrigger(r, opts?.trigger)) : allRules;
    // 1) No rules: clear old errors/warnings, but notify only if changed
    if (allRules.length === 0) {
      const prevErrors = this._errors.get(key) || [];
      const prevWarns = this._warnings.get(key) || [];

      let mask: ChangeMask = 0;
      if (prevErrors.length) {
        this._errors.delete(key);
        mask |= ChangeTag.Errors;
      }
      if (prevWarns.length) {
        this._warnings.delete(key);
        mask |= ChangeTag.Warnings;
      }

      if (mask) {
        this.enqueueNotify([key], mask);
        this.triggerOnFieldsChange([key]);
      }
      return true;
    }

    // 2) Rules exist, but none for this trigger: skip (no write/notify); return current "is error-free"
    if (opts?.trigger && rules.length === 0) {
      const hasError = (this._errors.get(key) || []).length > 0;
      return !hasError;
    }

    // This call replaces a validation still waiting for its debounce. Its callers (such as a submit) must still get a
    // result, and the rules they asked for must still run.
    // 本次调用会取代仍在等待防抖的校验。之前的调用方（如提交）仍需得到结果，它们要求的规则也必须执行。
    const pending = this._pendingValidations.get(key);
    const needAllRules = !opts?.trigger || Boolean(pending?.allRules);
    if (needAllRules) rules = allRules;

    // Pick the smallest debounce
    const msList = rules.map(r => r?.debounceMs ?? Infinity);
    const debounceMs = Math.min(...msList) === Infinity ? 160 : Math.min(...msList);

    if (pending) {
      clearTimeout(pending.timer);
      this._pendingValidations.delete(key);
    }

    const run = async (): Promise<boolean> => {
      const token = (this._validateToken.get(key) || 0) + 1;
      this._validateToken.set(key, token);

      // —— Begin validation: only notify/callback on first entering validating state
      const wasValidating = this._validating.has(key);
      if (!wasValidating) {
        this._validating.add(key);
        this._validated.delete(key);
        this.enqueueNotify([key], ChangeTag.Validating);
        this.triggerOnFieldsChange([key]);
      }

      const value = this.getFieldValue(key);

      let errors: string[] = [];
      let warns: string[] = [];

      try {
        const { errors: validErrors, warns: validWarns } = await runRulesWithMode(
          value,
          rules,
          opts?.mode ?? 'parallelAll',
          this._store,
          this._validateMessages
        );

        errors = validErrors;
        warns = validWarns;
      } catch (e: any) {
        // 4) Fallback: convert thrown errors into messages (avoid silent pass/hang)
        errors = [String(e?.message ?? e)];
      }

      // Concurrency elimination: if token changes, skip persisting results. The callers were handed to the newer run.
      // token 已变化则不写入结果，调用方已移交给更新的那次校验
      if (this._validateToken.get(key) !== token) return false;

      // === Compare new vs old; only persist & notify on change ===
      const prevErrors = this._errors.get(key) || [];
      const prevWarns = this._warnings.get(key) || [];

      const errorsChanged = !isEqual(prevErrors, errors);
      const warnsChanged = !isEqual(prevWarns, warns);

      if (errorsChanged) {
        errors.length ? this._errors.set(key, errors) : this._errors.delete(key);
      }
      if (warnsChanged) {
        warns.length ? this._warnings.set(key, warns) : this._warnings.delete(key);
      }

      let mask: ChangeMask = 0;
      let needFieldsChange = false;

      if (this._validating.has(key)) {
        this._validating.delete(key);
        this._validated.add(key);
        mask |= ChangeTag.Validated | ChangeTag.Validating;
        needFieldsChange = true; // meta changed
      }
      if (errorsChanged) {
        mask |= ChangeTag.Errors;
        needFieldsChange = true;
      }
      if (warnsChanged) {
        mask |= ChangeTag.Warnings;
        needFieldsChange = true;
      }

      if (mask) this.enqueueNotify([key], mask);

      if (needFieldsChange) this.triggerOnFieldsChange([key]);

      return errors.length === 0;
    };

    return await new Promise<boolean>(resolve => {
      const resolvers = [...(pending?.resolvers ?? []), resolve];

      const start = () => {
        this._pendingValidations.delete(key);

        // Take over the callers of a validation that is still running, and the rules they asked for. Otherwise a submit
        // would fail without any error when the field is validated again.
        // 接管仍在执行的校验的调用方及其要求的规则，否则字段再次校验时，提交会在没有任何错误的情况下失败。
        const previous = this._runningValidations.get(key);
        const current: RunningValidation = {
          allRules: needAllRules || Boolean(previous?.allRules),
          resolvers: [...(previous?.resolvers ?? []), ...resolvers]
        };

        if (current.allRules) rules = allRules;
        this._runningValidations.set(key, current);

        const result = run();
        const settle = () => {
          // A newer validation took over the callers, or the row moved
          // 调用方已由更新的校验接管，或该行已移动
          if (this._runningValidations.get(key) !== current) return;

          this._runningValidations.delete(key);
          current.resolvers.forEach(done => done(result));
        };

        result.then(settle, settle);
      };

      if (debounceMs > 0) {
        const timer = setTimeout(start, debounceMs);
        this._pendingValidations.set(key, { allRules: needAllRules, resolvers, timer });
      } else {
        start();
      }
    });
  };

  private validateFields = async (names?: NamePath[], opts?: ValidateFieldsOptions) => {
    let list: string[];

    if (names && names.length > 0) {
      const normalized = names.map(n => keyOfName(n));
      if (opts?.dirty) {
        // Only take dirty ones among names
        list = normalized.filter(k => this._dirty.has(k));
      } else {
        // All names
        list = normalized;
      }
    } else if (opts?.dirty) {
      // No names provided → validate all dirty fields
      list = Array.from(this._dirty);
    } else {
      // No names provided → validate all fields

      list = this._fieldEntities.map(e => e.name as string);
    }

    if (!list.length) return true;

    // Mark validating, but only the fields that have rules to run: nothing would clear the mark of the others
    // 标记为校验中，但只标记有规则要执行的字段：其他字段的标记不会有人清除
    this.transaction(() => {
      for (const k of list) {
        const hasRules = this._rules.get(k)?.some(rule => !opts?.trigger || matchTrigger(rule, opts.trigger));

        if (hasRules && !this._validating.has(k)) {
          this._validating.add(k);
          this.enqueueNotify([k], ChangeTag.Validating);
        }
      }
    });

    // Not in a transaction: it would hold back every notification of the form, such as typing, until the rules finish
    // 不能放在事务里：否则规则执行完之前，整个表单的通知（如输入）都会被压住
    const results = await Promise.all(list.map(n => this.validateField(n, opts)));

    return results.every(Boolean);
  };

  // ------------------------------------------------
  // Transactions (begin/commit/rollback)
  // ------------------------------------------------

  private begin() {
    this._txDepth += 1;
  }

  private commit() {
    if (this._txDepth === 0) return;

    this._txDepth -= 1;

    if (this._txDepth === 0 && this._txPending.size) {
      const snap = Array.from(this._txPending.entries());
      this._txPending.clear();
      // eslint-disable-next-line no-bitwise
      for (const [k, mask] of snap) this._pending.set(k, (this._pending.get(k) || 0) | mask);

      this.scheduleFlush();
    }
  }

  private rollback() {
    this._txPending.clear();
    this._txDepth = 0;
  }

  private transaction = <T>(fn: () => T): T => {
    this.begin();
    try {
      return fn();
    } catch (e) {
      this.rollback();
      throw e;
    } finally {
      this.commit();
    }
  };

  private transactionAsync = async <T>(fn: () => Promise<T>): Promise<T> => {
    this.begin();
    try {
      return await fn();
    } catch (e) {
      this.rollback();
      throw e;
    } finally {
      this.commit();
    }
  };

  // ===== Array Operation =====

  /** Gets or creates an array key manager for tracking array field keys */
  private getArrayKeyManager = (name: string) => {
    let mgr = this.arrayKeyMap.get(name);
    if (!mgr) {
      mgr = { id: 0, keys: [] };
      this.arrayKeyMap.set(name, mgr);
    }
    return mgr;
  };

  /**
   * Moves the state of list items to their new index, and drops the state of removed items
   *
   * @param name - Key of the list
   * @param before - Item keys before the operation
   * @param after - Item keys after the operation
   */
  private moveListState = (name: string, before: number[], after: number[]) => {
    const changed = new Set<string>();

    /** Returns the new key, or `undefined` when the item was removed */
    const toNewKey = (key: string): string | undefined => {
      if (key === name || !isUnderPrefix(key, name)) return key;

      const [index, ...rest] = key.slice(name.length + 1).split('.');
      const itemKey = before[Number(index)];

      if (itemKey === undefined) return key;

      const nextIndex = after.indexOf(itemKey);
      const nextKey = nextIndex === -1 ? undefined : [name, nextIndex, ...rest].join('.');

      if (nextKey !== key) {
        changed.add(key);
        if (nextKey) changed.add(nextKey);
      }

      return nextKey;
    };

    const moveMap = <T>(source: Map<string, T>) => {
      const next = new Map<string, T>();

      source.forEach((value, key) => {
        const nextKey = toNewKey(key);
        if (nextKey !== undefined) next.set(nextKey, value);
      });

      return next;
    };

    const moveSet = (source: Set<string>) => {
      return new Set(Array.from(source, toNewKey).filter(key => key !== undefined));
    };

    // A running validation would write its result to the old index, so discard it
    // 进行中的校验会把结果写到旧下标上，因此作废
    this._validating = new Set(
      Array.from(this._validating).filter(key => {
        if (toNewKey(key) === key) return true;

        this.discardRunningValidation(key, false);

        return false;
      })
    );

    this._errors = moveMap(this._errors);
    this._warnings = moveMap(this._warnings);
    this._touched = moveSet(this._touched);
    this._dirty = moveSet(this._dirty);
    this._validated = moveSet(this._validated);
    this._disabledKeys = moveSet(this._disabledKeys);
    this._hiddenKeys = moveSet(this._hiddenKeys);
    this.arrayKeyMap = moveMap(this.arrayKeyMap);

    if (changed.size > 0) this.enqueueNotify(Array.from(changed), ChangeTag.All);
  };

  /** Performs array operations on form fields (insert, remove, move, swap, replace) */
  private arrayOp = (name: NamePath, args: ArrayOpArgs): void => {
    const arr = this.getFieldValue(name);
    if (!Array.isArray(arr)) return;

    // Ignore invalid indexes: `splice` counts negative ones from the end, and a swap would leave holes
    // 忽略无效下标：`splice` 会把负数当作从末尾计数，交换则会留下空位
    const isItem = (index: number) => Number.isInteger(index) && index >= 0 && index < arr.length;

    if (args.op === 'insert') {
      // Past the end appends / 超过末尾时追加
      if (!Number.isInteger(args.index) || args.index < 0) return;
    } else if ('from' in args) {
      if (!isItem(args.from) || !isItem(args.to)) return;
    } else if (!isItem(args.index)) return;

    const next = arr.slice();
    const ak = keyOfName(name);

    const keyMgr = this.getArrayKeyManager(ak);

    // One key per item, so that the state can follow the items
    // 保证每一项都有 key，状态才能跟随列表项移动
    keyMgr.keys = arr.map((_item, i) => keyMgr.keys[i] ?? keyMgr.id++);
    const keysBefore = keyMgr.keys.slice();

    const mark = (mask: ChangeMask = ChangeTag.Value) => this.enqueueNotify([name], mask);

    switch (args.op) {
      case 'insert': {
        const { index, item } = args;
        next.splice(index, 0, item);
        keyMgr.keys.splice(index, 0, keyMgr.id++);
        this._store = deepSet(this._store, name, next);
        this._validated.delete(ak);
        mark();
        break;
      }
      case 'remove': {
        const { index } = args;
        next.splice(index, 1);
        keyMgr.keys.splice(index, 1);
        this._store = deepSet(this._store, name, next);
        this._validated.delete(ak);
        mark();
        break;
      }
      case 'move': {
        const { from, to } = args;
        const [x] = next.splice(from, 1);
        next.splice(to, 0, x);
        keyMgr.keys = move(keyMgr.keys, from, to);
        this._store = deepSet(this._store, name, next);
        this._validated.delete(ak);
        mark();
        break;
      }
      case 'swap': {
        const { from, to } = args;
        const tmp = next[from];
        next[from] = next[to];
        next[to] = tmp;
        [keyMgr.keys[from], keyMgr.keys[to]] = [keyMgr.keys[to], keyMgr.keys[from]];
        this._store = deepSet(this._store, name, next);
        this._validated.delete(ak);
        mark();
        break;
      }
      case 'replace': {
        const { index, item } = args;
        next[index] = item;
        this._store = deepSet(this._store, name, next);
        this._validated.delete(ak);
        mark();
        break;
      }
      default:
        return;
    }

    this.moveListState(ak, keysBefore, keyMgr.keys);

    // The values of the fields in the list changed as well, and so did those of their watchers
    // 列表内各字段的值也变了，需要通知它们以及监听它们的 watch
    const childKeys = Array.from(this._exactListeners.keys()).filter(key => key !== ak && isUnderPrefix(key, ak));

    if (childKeys.length > 0) this.enqueueNotify(childKeys, ChangeTag.Value);

    // A list operation is an edit like any other: update the state of the list and run the callbacks
    // 列表操作与其他编辑一样，需要更新列表的状态并触发回调
    if (!isEqual(arr, next)) {
      mark(this.updateMetaState(ak, next, this.getInitialValue(ak)));

      this._callbacks.onValuesChange?.(deepSet({}, ak, next), this._store);
      this.triggerOnFieldsChange([ak, ...childKeys]);
    }

    // Recompute last, so that computed fields read the updated list
    // 最后再重新计算，确保计算字段读到的是更新后的列表
    this.recomputeTargets(this.collectDependents([ak]));
  };

  private getArrayFields = (name: NamePath, initialValue?: StoreValue[], disabled?: boolean) => {
    const arr = (this.getFieldValue(name) as any[]) || initialValue || [];

    const ak = keyOfName(name);

    const keyMgr = this.getArrayKeyManager(ak);

    return arr.map((___, i) => {
      if (keyMgr.keys[i] === undefined) {
        keyMgr.keys[i] = keyMgr.id++;
      }
      return {
        disabled,
        key: String(keyMgr.keys[i]),
        name: `${ak}.${i}`
      };
    });
  };

  // ===== FieldChange =====
  /**
   * Triggers the onFieldsChange callback for specified fields
   *
   * @param nameList - Array of field names that have changed
   */
  triggerOnFieldsChange = (nameList: NamePath[]) => {
    if (this._callbacks?.onFieldsChange) {
      // A flat list: `getFields` nests its result by path
      // 扁平列表：`getFields` 的结果按路径嵌套
      const changedKeys = new Set(nameList.map(keyOfName));
      const allFields = this._fieldEntities.map(e => this.getField(e.name));

      this._callbacks.onFieldsChange(
        allFields.filter(field => changedKeys.has(field.name)),
        allFields
      );
    }
  };

  // ===== Submit =====

  /** Removes disabled and hidden fields from values before submission */
  private _pruneForSubmit(values: Store): Store {
    const blockedKeys = [...this._disabledKeys, ...this._hiddenKeys];
    const isBlocked = (key: string) => blockedKeys.some(b => isUnderPrefix(key, b));

    const walk = (node: any, prefix: PathTuple): any => {
      const isBlockedChild = (key: string) => isBlocked(keyOfName([...prefix, key]));

      if (isArray(node)) {
        return node.flatMap((item, i) => (isBlockedChild(String(i)) ? [] : [walk(item, [...prefix, String(i)])]));
      }

      // Date, File and other class instances are values: copying their keys would destroy them. Only walk into one when
      // it contains a blocked field.
      // Date、File 等类实例是值，逐个复制属性会破坏它们；只有内部存在被屏蔽的字段时才递归。
      const path = keyOfName(prefix);
      const hasBlockedChild = blockedKeys.some(b => isUnderPrefix(b, path));

      if (isPlainObject(node) || (hasBlockedChild && node && typeof node === 'object')) {
        const entries = Object.entries(node).filter(([key]) => !isBlockedChild(key));

        return Object.fromEntries(entries.map(([key, value]) => [key, walk(value, [...prefix, key])]));
      }

      return node;
    };

    return isBlocked('') ? {} : walk(values, []);
  }

  /**
   * Builds the payload for failed form submission
   *
   * @returns Object containing error information and form state
   */
  private buildFailedPayload = () => {
    const errorMap = Object.fromEntries(this._errors);
    const warningMap = Object.fromEntries(this._warnings);

    const errorFields = Array.from(this._errors.entries()).map(([name, errors]) => ({
      errors,
      name,
      touched: this._touched.has(name),
      validating: this._validating.has(name),
      value: this.getFieldValue(name),
      warnings: this._warnings.get(name) || []
    }));

    // Note: Map iteration order is insertion order; if you want the
    // "first error field" to follow DOM order, you can sort here by
    // your field registration order (_fieldEntities).
    const firstErrorName = errorFields[0]?.name;

    return {
      errorCount: errorFields.length,
      errorFields,
      errorMap,
      firstErrorName,
      submittedAt: Date.now(),
      values: this._store,
      warningMap
    };
  };

  /** Subscribes to form-level state changes; returns an unsubscribe function */
  private subscribeFormState = (cb: () => void) => {
    this._formStateListeners.add(cb);

    return () => {
      this._formStateListeners.delete(cb);
    };
  };

  private setSubmitting = (submitting: boolean) => {
    this._isSubmitting = submitting;
    this._formStateListeners.forEach(cb => cb());
  };

  /**
   * Submits the form after validation Calls onFinish if validation passes, onFinishFailed if it fails. `isSubmitting`
   * stays true until an async onFinish settles, and submits during that time are ignored. Resetting or unmounting the
   * form during validation cancels the submit, without calling either callback.
   *
   * 校验通过后调用 onFinish，失败则调用 onFinishFailed。异步 onFinish 结束前 `isSubmitting` 保持为 true，期间的重复提交会被忽略。
   * 校验期间重置整个表单或卸载表单会取消本次提交，两个回调都不会调用。
   */
  private submit = async (prune: boolean = true) => {
    if (this._isSubmitting) return;

    // Update everything before notifying, so that listeners never read a stale count
    // 先更新全部状态再通知，避免订阅者读到旧的提交次数
    this._isSubmitted = true;
    this._isSubmitSuccessful = false;
    this._submitCount++;
    this.setSubmitting(true);

    let ok = false;
    const resets = this._resetTracker.start();

    // isSubmitting must be released even if validation or onFinish throws, otherwise the form can never submit again
    // 校验或 onFinish 抛错时也必须释放 isSubmitting，否则表单再也无法提交
    try {
      // Run internal rules validation
      const rulesOk = await this.validateFields();
      if (resets.isFormReset()) return;

      // Run schema validation if a schema validator is registered
      let schemaOk = true;
      if (this._schemaValidator) {
        const issues = await this._schemaValidator(this._store);
        if (resets.isFormReset()) return;

        schemaOk = issues.length === 0;

        // No field clears an error whose path has no field, so drop the ones of the previous submit here
        // 没有对应字段的错误不会被任何字段清除，因此在这里去掉上次提交留下的
        const fieldNames = new Set(this.getFieldNames());
        const stale = Array.from(this._errors.keys()).filter(k => !fieldNames.has(k));
        const entries = [
          ...stale.map((k): [string, string[]] => [k, []]),
          ...toEntries(issues).filter(([k]) => !resets.isReset(k))
        ];

        // An empty array would clear every error / 空数组会清除全部错误
        if (entries.length > 0) this.baseDispatch({ entries, type: 'setExternalErrors' });
      }

      ok = rulesOk && schemaOk;

      if (ok) {
        const values = prune ? this._pruneForSubmit(this._store) : this._store;
        await this._callbacks.onFinish?.(values);

        // Only successful once onFinish has settled without an error
        // onFinish 正常结束后才算提交成功
        this._isSubmitSuccessful = true;
      }
    } finally {
      resets.stop();
      this.setSubmitting(false);
    }

    if (!ok) {
      this._callbacks.onFinishFailed?.(this.buildFailedPayload());
    }
  };

  /** Destroys the form and cleans up all state */
  private destroyForm = (clearOnDestroy?: boolean) => {
    if (clearOnDestroy) {
      // destroy form reset store
      this.updateStore({});
    }

    this._touched.clear();
    this._dirty.clear();
    this._errors.clear();
    this._warnings.clear();
    this._validating.clear();
    this._validated.clear();
    // Cancels a submit that is still validating: the fields unmount, so it can no longer be validated
    // 取消仍在校验的提交：字段都会卸载，已无法完成校验
    this._resetTracker.reset();
    this.discardAllValidations();
    this._exactListeners.clear();
    this._prefixListeners.clear();
    this._pending.clear();

    this.rollback();
  };

  // ===== Batch processing notification =====

  private subscribe = (
    name: NamePath,
    cb: Listener['cb'],
    opt?: { includeChildren?: boolean; mask?: ChangeMask; notifyCurrent?: boolean }
  ) => {
    const key = keyOfName(name);

    const bucket = opt?.includeChildren ? this._prefixListeners : this._exactListeners;

    let listeners = bucket.get(key);

    if (!listeners) {
      listeners = new Set();
      bucket.set(key, listeners);
    }

    const listener: Listener = { cb, mask: opt?.mask ?? ChangeTag.All };

    listeners.add(listener);

    let done = false;
    return () => {
      if (done) return;
      done = true;
      const s = bucket.get(key);
      s?.delete(listener);
      if (s && s.size === 0) bucket.delete(key);
    };
  };

  private subscribeField = (
    names: NamePath | NamePath[] | undefined,
    cb: Listener['cb'],
    opt?: { includeChildren?: boolean; mask?: ChangeMask; notifyCurrent?: boolean }
  ) => {
    let arr: NamePath[];

    if (!names) {
      arr = ['*']; // Subscribe to all by default
    } else if (Array.isArray(names)) {
      arr = names;
    } else {
      arr = [names];
    }

    let active = true;
    const unsubs = arr.map(n => this.subscribe(n, cb, opt));

    if (opt?.notifyCurrent) {
      const currentName = arr[0] ?? '*';

      microtask(() => {
        if (!active) return;

        const currentKey = keyOfName(currentName);
        const currentValue = currentKey === '*' ? this._store : deepGet(this._store, currentKey);

        cb(currentValue, currentKey, this._store, opt.mask ?? ChangeTag.All);
      });
    }

    return () => {
      active = false;
      unsubs.forEach(fn => fn());
    };
  };

  // --- Private: Actually notify (merge triggers in a single microtask)

  private markPending = (key: string, mask: ChangeMask) => {
    if (this._txDepth > 0) {
      this._txPending.set(key, (this._txPending.get(key) ?? 0) | mask);
    } else {
      this._pending.set(key, (this._pending.get(key) ?? 0) | mask);
    }
  };

  private enqueueNotify = (names?: NamePath[] | string[], mask: ChangeMask = ChangeTag.All) => {
    if (!names || names.length === 0) this.markPending('*', mask);
    else for (const n of names) this.markPending(keyOfName(n), mask);

    this.scheduleFlush();
  };

  private scheduleFlush = () => {
    if (this._txDepth > 0) return; // During the transaction, do not flush; wait for commit.

    if (!this._flushScheduled) {
      this._flushScheduled = true;
      microtask(() => this.flushNotify());
    }
  };

  private flushNotify = () => {
    this._flushScheduled = false;

    if (this._pending.size === 0) return;

    const snapshot = Array.from(this._pending.entries());

    this._pending.clear();

    const fire = (key: string, mask: ChangeMask, listeners?: Set<Listener>) => {
      listeners?.forEach(({ cb, mask: m }) => {
        if ((m & mask) !== 0) cb(this.getFieldValue(key), key, this._store, mask);
      });
    };

    if (snapshot.some(([k]) => k === '*')) {
      for (const [k, listeners] of this._exactListeners) fire(k, ChangeTag.All, listeners);
      for (const [k, listeners] of this._prefixListeners) fire(k, ChangeTag.All, listeners);
      return;
    }

    for (const [k, mask] of snapshot) fire(k, mask, this._exactListeners.get(k));

    for (const [prefixKey, listeners] of this._prefixListeners) {
      let aggMask = 0;

      for (const [k, mk] of snapshot) {
        if (isUnderPrefix(k, prefixKey)) aggMask |= mk; // ← Only aggregate masks for matched keys
      }

      if (aggMask) {
        fire(prefixKey, aggMask, listeners);
      }
    }
  };

  getForm = () => {
    return {
      arrayOp: (name: NamePath) => ({
        insert: (index: number, item: any) => {
          this.dispatch({ args: { index, item, op: 'insert' }, name, type: 'arrayOp' });
        },
        move: (from: number, to: number) => {
          this.dispatch({ args: { from, op: 'move', to }, name, type: 'arrayOp' });
        },
        remove: (index: number) => {
          this.dispatch({ args: { index, op: 'remove' }, name, type: 'arrayOp' });
        },
        replace: (index: number, val: any) => {
          this.dispatch({ args: { index, item: val, op: 'replace' }, name, type: 'arrayOp' });
        },
        swap: (index: number, j: number) => {
          this.dispatch({ args: { from: index, op: 'swap', to: j }, name, type: 'arrayOp' });
        }
      }),
      getField: this.getField,
      getFieldError: this.getFieldError,
      getFields: this.getFields,
      getFieldsError: this.getFieldsError,
      getFieldsTouched: this.getFieldsTouched,
      getFieldsValidated: this.getFieldsValidated,
      getFieldsValidating: this.getFieldsValidating,
      getFieldsValue: this.getFieldsValue,
      getFieldsWarning: this.getFieldsWarning,
      getFieldTouched: this.getFieldTouched,
      getFieldValidated: this.getFieldValidated,
      getFieldValidating: this.getFieldValidating,
      getFieldValue: this.getFieldValue,
      getFieldWarning: this.getFieldWarning,
      getFormState: this.getFormState,
      getInternalHooks: this.getInternalHooks,
      isDisabled: this.isDisabled,
      isHidden: this.isHidden,
      resetFields: (names: string[] = []) => this.dispatch({ names, type: 'reset' }),
      setDisabled: this.setDisabled,
      setFieldError: (name: string, errors: string[]) =>
        this.dispatch({ entries: [[name, errors]], type: 'setExternalErrors' }),
      setFieldsError: (entries: Record<string, string[]>) => {
        const list = Object.entries(entries);
        // Empty entries would make setExternalErrors clear every error, so an empty object must do nothing
        // setExternalErrors 的空数组表示清空全部错误，这里传空对象应当什么都不做
        if (list.length) this.dispatch({ entries: list, type: 'setExternalErrors' });
      },
      setFieldsValue: (values: Store, validate = false) => this.dispatch({ type: 'setFieldsValue', validate, values }),
      setFieldValue: (name: string, value: StoreValue, validate = false) =>
        this.dispatch({ name, type: 'setFieldValue', validate, value }),
      setHidden: this.setHidden,
      submit: this.submit,
      subscribeField: this.subscribeField,
      use: this.use,
      validateField: (name: string, opts?: ValidateOptions) => this.dispatch({ name, opts, type: 'validateField' }),
      validateFields: (names?: string[], opts?: ValidateFieldsOptions) =>
        this.dispatch({ name: names, opts, type: 'validateFields' })
    };
  };

  getInternalHooks = () => {
    return {
      arrayOp: this.arrayOp,
      destroyForm: this.destroyForm,
      dispatch: this.dispatch,
      getArrayFields: this.getArrayFields,
      getFieldNames: this.getFieldNames,
      getInitialValue: this.getInitialValue,
      initField: this.initField,
      registerComputed: this.registerComputed,
      registerEffect: this.registerEffect,
      registerField: this.registerField,
      setCallbacks: this.setCallbacks,
      setFieldRules: this.setFieldRules,
      setFieldsValue: this.setFieldsValue,
      setFieldValue: this.setFieldValue,
      setInitialValues: this.setInitialValues,
      setPreserve: this.setPreserve,
      setSchemaValidator: this.setSchemaValidator,
      setValidateMessages: this.setValidateMessages,
      subscribeField: this.subscribeField,
      subscribeFormState: this.subscribeFormState,
      transaction: this.transaction,
      transactionAsync: this.transactionAsync
    };
  };
}

export default FormStore;
