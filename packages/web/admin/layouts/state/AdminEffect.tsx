/* eslint-disable react-hooks/exhaustive-deps */
import { useSettingsTheme } from '@shell/theme';
import { useUpdateEffect } from 'ahooks';
import { useEffect } from 'react';

import { LAYOUT_MODE_VERTICAL } from '../constant';
import { getAdminLayoutsOptions } from '../setup';
import AdminTabEffect from './AdminTabEffect';
import { useAdminState } from './use-admin-state';

const AdminEffect = () => {
  const { isMobile, mixSiderFixed, setMixSiderFixed, setSiderCollapse, siderCollapse } = useAdminState();

  const { layout, setThemeLayout } = useSettingsTheme();
  const { storage } = getAdminLayoutsOptions();

  useEffect(() => {
    if (isMobile) {
      // backup theme setting before is mobile
      storage.set('backupThemeSettingBeforeIsMobile', {
        layout: layout.mode,
        siderCollapse
      });

      setThemeLayout(LAYOUT_MODE_VERTICAL);

      setSiderCollapse(true);
    } else {
      // when is not mobile, recover the backup theme setting
      const backup = storage.get('backupThemeSettingBeforeIsMobile');

      if (backup) {
        setThemeLayout(backup.layout);

        setSiderCollapse(backup.siderCollapse);

        storage.remove('backupThemeSettingBeforeIsMobile');
      }
    }
  }, [isMobile]);

  // Restore once per layout. Reading it in useAdminState would reset the pin whenever a new consumer mounts.
  // 每个布局只恢复一次；放在 useAdminState 里读取，会让每个新挂载的调用方都把固定状态重置一遍。
  useEffect(() => {
    setMixSiderFixed(storage.get('mixSiderFixed') === 'Y');
  }, []);

  useUpdateEffect(() => {
    storage.set('mixSiderFixed', mixSiderFixed ? 'Y' : 'N');
  }, [mixSiderFixed]);

  return <AdminTabEffect />;
};

export default AdminEffect;
