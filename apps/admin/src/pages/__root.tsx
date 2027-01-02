import { Outlet, createRootRouteWithContext, useLocation, useMatches } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import ErrorPage from './error';
import GlobalLoading from './loading';
import NotFound from './not-found';

const Root = () => {
  const { pathname } = useLocation();
  // Use the deepest route that has a title, since index routes may keep it on the parent layout
  // 取最深一级有标题的路由，因为 index 路由的标题可能写在父级 layout 上
  const routeMeta = useMatches({
    select: matches => matches.findLast(match => match.staticData.i18nKey || match.staticData.title)?.staticData
  });
  const { t } = useTranslation();

  const documentTitle = routeMeta?.i18nKey ? t(routeMeta.i18nKey) : routeMeta?.title;

  useEffect(() => {
    if (documentTitle) {
      document.title = documentTitle;
    }
  }, [documentTitle]);

  useEffect(() => {
    globalConfig.nprogress.done();

    return () => {
      globalConfig.nprogress.start();
    };
  }, [pathname]);

  return <Outlet />;
};

export const Route = createRootRouteWithContext<Router.RouterContext>()({
  component: Root,
  notFoundComponent: NotFound,
  beforeLoad: async ({ context }) => {
    if (!context.isAuthInitialized && context.isLoggedIn) {
      await context.initAuth();
    }
  },
  staticData: {
    title: 'SkyrocAdmin'
  },
  errorComponent: ErrorPage,
  pendingComponent: GlobalLoading
});
