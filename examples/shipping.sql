WITH
l(id, qty) AS (
  VALUES ('0007',2), ('0142',3), ('0142',4),
         ('0230',1), ('0081',6), ('0314',4)
),
r(id, qty) AS (
  VALUES ('7',2), ('0142',7), ('0230',2),
         ('0081',6), ('0314',3)
),
rows_in AS (
  SELECT 'L' AS src, id, qty FROM l
  UNION ALL
  SELECT 'R', id, qty FROM r
),
by_id AS (
  SELECT id,
         COUNT(CASE WHEN src='L' THEN 1 END) AS nl,
         COUNT(CASE WHEN src='R' THEN 1 END) AS nr,
         SUM(CASE WHEN src='L' THEN qty END) AS ql,
         SUM(CASE WHEN src='R' THEN qty END) AS qr
  FROM rows_in
  GROUP BY id
)
SELECT id, nl, nr, ql, qr,
       CASE
         WHEN nl>1 OR nr>1 THEN '重复待核'
         WHEN nl=0 THEN '仅右'
         WHEN nr=0 THEN '仅左'
         WHEN ql=qr THEN '一致'
         ELSE '件数不同'
       END AS verdict
FROM by_id
ORDER BY id;
