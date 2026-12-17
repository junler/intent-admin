// @vitest-environment jsdom
import { App } from 'antd';
import { act, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { api, ApiError, Code } from '@/utils/request';
import OAuthGrantsPage from './index';

vi.mock('@ant-design/pro-components', () => ({
  PageContainer: ({ children }: { children: ReactNode }) => (
    <main>{children}</main>
  ),
  ProTable: ({
    request,
    onRequestError,
    onLoad,
    locale,
  }: {
    request: () => Promise<{ data: unknown[] }>;
    onRequestError?: (error: Error) => void;
    onLoad?: (rows: unknown[]) => void;
    locale: { emptyText: ReactNode };
  }) => (
    <div>
      <button
        type="button"
        onClick={() =>
          void request().then(({ data }) => onLoad?.(data), onRequestError)
        }
      >
        Reload
      </button>
      {locale.emptyText}
    </div>
  ),
}));

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('explains when MCP OAuth is disabled and clears the warning after a successful refresh', async () => {
  const get = vi.spyOn(api, 'get');
  get.mockRejectedValueOnce(new ApiError(Code.NotFound, '接口不存在'));
  get.mockResolvedValueOnce([]);

  await act(async () => {
    root.render(
      <App>
        <OAuthGrantsPage />
      </App>,
    );
  });
  const reload = container.querySelector('button')!;
  await act(async () => reload.click());

  expect(get).toHaveBeenCalledWith('/oauth/grants', undefined, {
    dedupe: false,
    silent: true,
  });
  expect(container.textContent).toContain('当前部署未启用 MCP OAuth');

  await act(async () => reload.click());

  expect(container.textContent).not.toContain('当前部署未启用 MCP OAuth');
  expect(container.textContent).toContain('尚未授权任何 MCP 客户端');
});
