import { usePageRefresh } from '@/hooks/usePageRefresh';
import { UploadOutlined, UserOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { history } from '@umijs/max';
import {
  App,
  Alert,
  Avatar,
  Button,
  Card,
  Form,
  Input,
  Select,
  Space,
  Tabs,
  Upload,
} from 'antd';
import { useEffect, useState } from 'react';
import { AiFormScope, AiFormMarker } from '@/components/ai/AiFormContext';
import type { Row } from '@/components/admin/types';
import { useAdminAction } from '@/components/admin/useAdminAction';
import { t } from '@/i18n';
import { useFormDraftStore } from '@/stores/formDraft';
import { usePageActive } from '@/contexts/ActivePageContext';
import { useUserStore } from '@/stores/user';
import { api } from '@/utils/request';
export default function Profile() {
  const [form] = Form.useForm();
  const [password] = Form.useForm();
  const [user, setUser] = useState<Row>({});
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState('profile');
  const active = usePageActive();
  const draft = useFormDraftStore((state) => state.draft);
  const owner = useUserStore((state) => state.identity?.user.userId);
  useEffect(() => {
    if (
      !active ||
      !loaded ||
      draft?.target.formId ||
      draft?.target.route !== '/system/profile'
    )
      return;
    const pending = useFormDraftStore
      .getState()
      .take(owner ?? 0, '/system/profile');
    if (!pending) return;
    const passwordForm = pending.target.path?.endsWith('/updatePwd');
    const names = passwordForm
      ? ['oldPassword', 'newPassword', 'confirmPassword']
      : ['nickName', 'email', 'phonenumber', 'sex'];
    const values = Object.fromEntries(
      Object.entries(pending.values).filter(([key]) => names.includes(key)),
    );
    if (
      passwordForm &&
      typeof values.newPassword === 'string' &&
      values.confirmPassword === undefined
    )
      values.confirmPassword = values.newPassword;
    (passwordForm ? password : form).setFieldsValue(values);
    setTab(passwordForm ? 'password' : 'profile');
  }, [active, loaded, draft, owner, form, password]);
  const { message } = App.useApp();
  async function load() {
    const data = await api.get<Row>('/system/user/profile');
    const value = data.user ?? data;
    setUser(value);
    if (value.mustChangePassword) setTab('password');
    form.setFieldsValue(value);
    setLoaded(true);
  }
  useEffect(() => {
    void load().catch(() => {});
  }, []);
  usePageRefresh(load);
  const action = useAdminAction(() => {
    void load().catch(() => {});
    useUserStore.getState().reset();
    void useUserStore
      .getState()
      .load()
      .catch(() => {});
  });
  async function saveProfile() {
    const values = await form.validateFields();
    await action.run({
      title: t('更新个人资料'),
      url: '/system/user/profile',
      method: 'PUT',
      args: { ...values, version: user.version },
      previewUrl: '/system/user/profile/update/preview',
    });
  }
  async function savePassword() {
    const values = await password.validateFields();
    await action.run({
      title: t('修改登录密码'),
      url: '/system/user/profile/updatePwd',
      method: 'PUT',
      args: {
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      },
      previewUrl: '/system/user/profile/updatePwd/preview',
      after: () => password.resetFields(),
    });
  }
  return (
    <PageContainer title={t('个人中心')}>
      <Card className="intent-profile-card">
        {user.mustChangePassword && (
          <Alert
            type="warning"
            showIcon
            title={t('请先修改初始密码')}
            className="mb-4"
          />
        )}
        <div className="mb-6 flex items-center gap-4">
          <Avatar
            size={72}
            src={user.avatar || undefined}
            icon={<UserOutlined />}
          />
          <div>
            <h2 className="text-xl font-semibold">
              {user.nickName || user.userName}
            </h2>
            <Upload
              accept="image/png,image/jpeg,image/webp"
              showUploadList={false}
              customRequest={async (option) => {
                try {
                  const data = new FormData();
                  data.append('avatarfile', option.file);
                  await api.post('/system/user/profile/avatar', data);
                  option.onSuccess?.({});
                  message.success(t('头像已更新'));
                  await load();
                } catch (error) {
                  option.onError?.(error as Error);
                }
              }}
            >
              <Button icon={<UploadOutlined />}>{t('上传头像')}</Button>
            </Upload>
            <Button
              className="ms-2"
              onClick={() => history.push('/system/token')}
            >
              {t('访问令牌')}
            </Button>
          </div>
        </div>
        <Tabs
          activeKey={tab}
          onChange={setTab}
          items={[
            {
              key: 'profile',
              label: t('基本资料'),
              children: (
                <AiFormScope
                  value={{
                    title: t('基本资料'),
                    mode: 'update',
                    route: '/system/profile',
                    path: '/system/user/profile',
                  }}
                >
                  <Form
                    form={form}
                    layout="horizontal"
                    labelWrap
                    className="max-w-lg"
                  >
                    <AiFormMarker />
                    <Form.Item
                      name="nickName"
                      label={t('昵称')}
                      rules={[{ required: true }]}
                    >
                      <Input />
                    </Form.Item>
                    <Form.Item
                      name="email"
                      label={t('邮箱')}
                      rules={[{ type: 'email' }]}
                    >
                      <Input />
                    </Form.Item>
                    <Form.Item name="phonenumber" label={t('手机')}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="sex" label={t('性别')}>
                      <Select
                        options={[
                          { label: t('男'), value: '0' },
                          { label: t('女'), value: '1' },
                          { label: t('未知'), value: '2' },
                        ]}
                      />
                    </Form.Item>
                    <Button
                      type="primary"
                      onClick={() => void saveProfile().catch(() => {})}
                    >
                      {t('保存资料')}
                    </Button>
                  </Form>
                </AiFormScope>
              ),
            },
            {
              key: 'password',
              label: t('修改密码'),
              children: (
                <AiFormScope
                  value={{
                    title: t('修改密码'),
                    mode: 'action',
                    route: '/system/profile',
                    path: '/system/user/profile/updatePwd',
                  }}
                >
                  <Form
                    form={password}
                    layout="horizontal"
                    labelWrap
                    className="max-w-lg"
                  >
                    <AiFormMarker />
                    <Form.Item
                      name="oldPassword"
                      label={t('当前密码')}
                      rules={[{ required: true }]}
                    >
                      <Input.Password autoComplete="current-password" />
                    </Form.Item>
                    <Form.Item
                      name="newPassword"
                      label={t('新密码')}
                      rules={[{ required: true }, { min: 6 }]}
                    >
                      <Input.Password autoComplete="new-password" />
                    </Form.Item>
                    <Form.Item
                      name="confirmPassword"
                      label={t('确认密码')}
                      dependencies={['newPassword']}
                      rules={[
                        { required: true },
                        ({ getFieldValue }) => ({
                          validator: (_, value) =>
                            value === getFieldValue('newPassword')
                              ? Promise.resolve()
                              : Promise.reject(new Error(t('两次密码不一致'))),
                        }),
                      ]}
                    >
                      <Input.Password autoComplete="new-password" />
                    </Form.Item>
                    <Space>
                      <Button
                        type="primary"
                        onClick={() => void savePassword().catch(() => {})}
                      >
                        {t('修改密码')}
                      </Button>
                    </Space>
                  </Form>
                </AiFormScope>
              ),
            },
          ]}
        />
        {action.modal}
      </Card>
    </PageContainer>
  );
}
