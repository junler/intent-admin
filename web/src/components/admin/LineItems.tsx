import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Form } from 'antd';
import { t } from '@/i18n';
import { Fields } from './Fields';
import type { Field } from './types';

// Form.List keeps validation and value ownership in the parent business form.
export function LineItems({
  name,
  fields,
  maxCount = 100,
}: {
  name: string;
  fields: Field[];
  maxCount?: number;
}) {
  return (
    <Form.List name={name}>
      {(rows, { add, remove }) => (
        <>
          {rows.map((row) => (
            <div key={row.key} className="intent-line-item">
              <div className="intent-form-grid">
                <LineItemFields prefix={[row.name]} fields={fields} />
              </div>
              <Button
                aria-label={t('删除明细')}
                icon={<MinusCircleOutlined />}
                onClick={() => remove(row.name)}
              />
            </div>
          ))}
          <Button
            icon={<PlusOutlined />}
            disabled={rows.length >= maxCount}
            onClick={() => add({})}
          >
            {t('添加明细')}
          </Button>
        </>
      )}
    </Form.List>
  );
}
function LineItemFields({
  prefix,
  fields,
}: {
  prefix: (string | number)[];
  fields: Field[];
}) {
  return (
    <Fields
      fields={fields.map((field) => ({
        ...field,
        namePath: [...prefix, field.name],
      }))}
    />
  );
}
