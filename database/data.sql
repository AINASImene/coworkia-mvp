
-- =========================================================
-- COWORKIA - Donnees initiales de demonstration
-- 8 zones et 100 postes de travail
-- Ce script peut etre execute plusieurs fois sans dupliquer
-- les zones ou les postes.
-- =========================================================

-- 1. Insertion des huit zones officielles
INSERT INTO zones (code, name, description, capacity, active)
VALUES
    ('AT', 'Atlas',   'Espace de coworking Atlas',   20, TRUE),
    ('BO', 'Boréal',  'Espace de coworking Boréal',  20, TRUE),
    ('CA', 'Calypso', 'Espace de coworking Calypso', 15, TRUE),
    ('DE', 'Delta',   'Espace de coworking Delta',   15, TRUE),
    ('EC', 'Echo',    'Espace de coworking Echo',    10, TRUE),
    ('FJ', 'Fjord',   'Espace de coworking Fjord',   10, TRUE),
    ('GA', 'Gaïa',    'Espace de coworking Gaïa',     5, TRUE),
    ('HE', 'Hélios',  'Espace de coworking Hélios',   5, TRUE)
ON CONFLICT (code)
DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    capacity = EXCLUDED.capacity,
    active = EXCLUDED.active;

-- 2. Generation des postes de travail
-- Exemples : AT-A, AT-B ... AT-T
-- Un poste PMR est identifie dans chaque zone.

INSERT INTO workstations (zone_id, code, status, accessible_pmr)
SELECT
    z.id,
    z.code || '-' || CHR(65 + n.numero),
    'AVAILABLE',
    (n.numero = 0)
FROM zones z
CROSS JOIN LATERAL
    generate_series(0, z.capacity - 1) AS n(numero)
WHERE z.code IN ('AT', 'BO', 'CA', 'DE', 'EC', 'FJ', 'GA', 'HE')
ON CONFLICT (code)
DO UPDATE SET
    zone_id = EXCLUDED.zone_id,
    status = EXCLUDED.status,
    accessible_pmr = EXCLUDED.accessible_pmr;

-- =========================================================
-- Verification du jeu de donnees
-- =========================================================

SELECT
    z.code,
    z.name,
    z.capacity AS capacite_prevue,
    COUNT(w.id) AS nombre_postes,
    COUNT(w.id) FILTER (
        WHERE w.accessible_pmr = TRUE
    ) AS nombre_postes_pmr
FROM zones z
LEFT JOIN workstations w ON w.zone_id = z.id
GROUP BY z.id, z.code, z.name, z.capacity
ORDER BY z.code;

-- Total general
SELECT
    COUNT(DISTINCT z.id) AS nombre_zones,
    COUNT(w.id) AS nombre_total_postes,
    COUNT(w.id) FILTER (
        WHERE w.accessible_pmr = TRUE
    ) AS nombre_total_postes_pmr
FROM zones z
LEFT JOIN workstations w ON w.zone_id = z.id;
