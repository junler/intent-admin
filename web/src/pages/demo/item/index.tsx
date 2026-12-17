import { CrudPage } from '@/components/admin/CrudPage';
import { statusOptions } from '@/components/admin/types';
import { t } from '@/i18n';

export default function DemoItemPage() {
  return (
    <CrudPage
      title={t('示例条目')}
      extra={
        <Space>
          <ImportDialog
            base="/demo/item"
            permission="demo:item:edit"
            templateHint={t('金额单位为分。')}
            onSuccess={() => {
              setSelected([]);
              void load().catch(() => {});
            }}
          />
          <Auth perm="demo:item:export">
            <Button
              icon={<DownloadOutlined />}
              onClick={() => void download('/demo/item/list/export', filters)}
            >
              {t('导出')}
            </Button>
          </Auth>
          <Button icon={<ReloadOutlined />} onClick={() => void load()}>
            {t('刷新')}
          </Button>
        </Space>
      }
    >
      <AiFormScope
        value={{
          title: t('搜索'),
          mode: 'action',
          formId: 'ui.demo.item.search',
        }}
      >
        <Form
          form={form}
          layout="inline"
          className="mb-4"
          onFinish={(values) => {
            setFilters(values);
            setPage((p) => ({ ...p, pageNum: 1 }));
          }}
        >
          <Form.Item name="name" label={t('名称')}>
            <Input placeholder={t('模糊匹配')} allowClear className="w-40" />
          </Form.Item>
          <Form.Item name="category" label={t('分类')}>
            <Input placeholder={t('精确匹配')} allowClear className="w-32" />
          </Form.Item>
          <Form.Item name="status" label={t('状态')}>
            <Select
              allowClear
              placeholder={t('全部')}
              className="w-28"
              options={[
                { value: '0', label: t('正常') },
                { value: '1', label: t('停用') },
              ]}
            />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {t('查询')}
              </Button>
              <Button
                onClick={() => {
                  form.resetFields();
                  setFilters({});
                  setPage((p) => ({ ...p, pageNum: 1 }));
                }}
              >
                {t('重置')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </AiFormScope>

      {canRemove && selected.length > 0 && (
        <Space className="mb-3">
          <Typography.Text type="secondary">
            {t('已选 ')}
            {selected.length} {t(' 项')}
          </Typography.Text>
          <Button
            danger
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => void remove(selected.map((r) => r.itemId))}
          >
            {t('批量删除')}
          </Button>
        </Space>
      )}

      <Table<DemoItem>
        rowKey="itemId"
        loading={loading}
        columns={columns}
        dataSource={data.rows}
        scroll={{ x: 1000 }}
        rowSelection={
          canRemove
            ? {
                selectedRowKeys: selected.map((r) => r.itemId),
                onChange: (_, rows) => setSelected(rows),
              }
            : undefined
        }
        pagination={{
          hideOnSinglePage: true,
          current: data.pageNum || page.pageNum,
          pageSize: data.pageSize || page.pageSize,
          total: data.total,
          showSizeChanger: true,
          showTotal: (total) => t('共 {value0} 条', { value0: total }),
          onChange: (pageNum, pageSize) => setPage({ pageNum, pageSize }),
        }}
      />
    </Card>
  );
}
