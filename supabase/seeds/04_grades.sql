-- Grades reference data (idempotent: safe to run after migration or on reset)
INSERT INTO grades (code, display_name, sort_order) VALUES
    ('pre-k', 'Pre-K', 0),
    ('k', 'Kindergarten', 1),
    ('1', '1st Grade', 2),
    ('2', '2nd Grade', 3),
    ('3', '3rd Grade', 4),
    ('4', '4th Grade', 5),
    ('5', '5th Grade', 6),
    ('6', '6th Grade', 7),
    ('7', '7th Grade', 8),
    ('8', '8th Grade', 9),
    ('9', '9th Grade', 10),
    ('10', '10th Grade', 11),
    ('11', '11th Grade', 12),
    ('12', '12th Grade', 13)
ON CONFLICT (code) DO NOTHING;
