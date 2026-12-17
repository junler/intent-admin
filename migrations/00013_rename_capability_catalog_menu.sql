-- +goose Up
SELECT pg_advisory_xact_lock(745186203);

-- Rename the shipped menu while preserving operator edits.
UPDATE sys_menu SET menu_name='能力目录'
WHERE path='/ai/capabilities' AND component='capabilities/index'
  AND menu_type='C' AND del_flag='0'
  AND create_by='system' AND update_by='' AND menu_name='能力浏览器';

-- +goose Down
SELECT pg_advisory_xact_lock(745186203);

UPDATE sys_menu SET menu_name='能力浏览器'
WHERE path='/ai/capabilities' AND component='capabilities/index'
  AND menu_type='C' AND del_flag='0'
  AND create_by='system' AND update_by='' AND menu_name='能力目录';
