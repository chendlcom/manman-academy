UPDATE cms_nodes
SET preview = '一年级 300 字',
    updated_at = '2027-01-02T20:00:00+08:00'
WHERE id = 'gm_n4' AND island_id = 'games';

INSERT OR REPLACE INTO schema_meta (key, value)
VALUES ('grade1_hanzi_game_v1', '2027-01-02');
