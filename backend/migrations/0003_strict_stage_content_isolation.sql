-- 慢慢学院 (manman-academy) incremental migration: strict stage content isolation
-- Rule: high stages must NOT include lower-stage starter content.
--   S1 (sprout_1_3):        4 islands / 4 nodes (s1_sounds, s1_shapes, s1_habits, s1_bilingual)
--   S2 (preschool_3_6):     3 islands / 11 nodes (s2_life x4, chinese/listen x3, math/number_sense x4)
--   S3 (primary_low_6_8):   5 islands / 56 nodes (english x7, chinese/pinyin+hanzi x21, math/make10+break10+direction+life_math x19, ai x5, games x4)
--   S4 (primary_high_9_12): 0 islands / 0 nodes (pending dedicated S4 curriculum)
--   S5 (teen_12_15):        0 islands / 0 nodes (pending dedicated S5 curriculum)
-- D1 rules: NO PRAGMA, NO BEGIN/COMMIT, NO sqlite_sequence. Idempotent and strictly CMS-only.

UPDATE cms_islands
SET config_json = json_set(config_json, '$.age_stages', json('["primary_low_6_8"]'))
WHERE id IN ('english', 'ai', 'games');

UPDATE cms_islands
SET config_json = json_set(config_json, '$.age_stages', json('["preschool_3_6","primary_low_6_8"]'))
WHERE id IN ('chinese', 'math');

UPDATE cms_islands
SET config_json = json_set(config_json, '$.age_stages', json('["sprout_1_3"]'))
WHERE id IN ('s1_sounds', 's1_shapes', 's1_habits', 's1_bilingual');

UPDATE cms_islands
SET config_json = json_set(config_json, '$.age_stages', json('["preschool_3_6"]'))
WHERE id = 's2_life';

UPDATE cms_nodes
SET config_json = json_set(config_json, '$.age_stages', json('["sprout_1_3"]'))
WHERE island_id IN ('s1_sounds', 's1_shapes', 's1_habits', 's1_bilingual');

UPDATE cms_nodes
SET config_json = json_set(config_json, '$.age_stages', json('["preschool_3_6"]'))
WHERE island_id = 's2_life'
   OR id IN ('ls_n1', 'ls_n2', 'ls_n3', 'ns_n1', 'ns_n2', 'ns_n3', 'ns_n4');

UPDATE cms_nodes
SET config_json = json_set(config_json, '$.age_stages', json('["primary_low_6_8"]'))
WHERE id IN (
  'en_n1', 'en_n2', 'en_n3', 'en_n4', 'en_n5', 'en_n6', 'en_n7',
  'py_n1', 'py_n2', 'py_n3', 'py_n4', 'py_n5', 'py_n6', 'py_n7', 'py_n8',
  'hz_n1', 'hz_n2', 'hz_n3', 'hz_n4', 'hz_n5', 'hz_n6', 'hz_n7', 'hz_n8', 'hz_n9', 'hz_n10', 'hz_n11', 'hz_n12', 'hz_n13',
  'ma_n1', 'ma_n2', 'ma_n3', 'ma_n4', 'ma_n5', 'ma_n6',
  'br_n1', 'br_n2', 'br_n3', 'br_n4',
  'dir_n1', 'dir_n2', 'dir_n3', 'dir_n4', 'dir_n5',
  'clk_n1', 'clk_n2', 'rmb_n1', 'rmb_n2',
  'ai_n1', 'ai_n2', 'ai_n3', 'ai_n4', 'ai_n5',
  'gm_n1', 'gm_n2', 'gm_n3', 'gm_n4'
);

INSERT OR REPLACE INTO schema_meta (key, value)
VALUES ('stage_content_isolation_v1', '2026-12-30');
