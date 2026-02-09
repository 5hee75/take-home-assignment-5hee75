-- Explicit unique index on grades.code (constraint already exists from table definition; named index for lookups)
CREATE UNIQUE INDEX IF NOT EXISTS idx_grades_code ON grades (code);

-- Replace tool_grades by grade codes: resolve codes to ids, then delete/insert (single transaction)
CREATE OR REPLACE FUNCTION set_tool_grades(p_tool_id uuid, p_grade_codes text[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  resolved_ids uuid[];
BEGIN
  SELECT ARRAY_AGG(id ORDER BY id) INTO resolved_ids
  FROM grades
  WHERE code = ANY(p_grade_codes);

  resolved_ids := COALESCE(resolved_ids, '{}');

  DELETE FROM tool_grades
  WHERE tool_id = p_tool_id
    AND (resolved_ids = '{}' OR grade_id <> ALL(resolved_ids));

  INSERT INTO tool_grades (tool_id, grade_id)
  SELECT p_tool_id, g.id
  FROM grades g
  WHERE g.code = ANY(p_grade_codes)
  ON CONFLICT (tool_id, grade_id) DO NOTHING;
END;
$$;

-- Replace teacher_grades by grade codes: same pattern
CREATE OR REPLACE FUNCTION set_teacher_grades(p_teacher_id uuid, p_grade_codes text[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  resolved_ids uuid[];
BEGIN
  SELECT ARRAY_AGG(id ORDER BY id) INTO resolved_ids
  FROM grades
  WHERE code = ANY(p_grade_codes);

  resolved_ids := COALESCE(resolved_ids, '{}');

  DELETE FROM teacher_grades
  WHERE teacher_id = p_teacher_id
    AND (resolved_ids = '{}' OR grade_id <> ALL(resolved_ids));

  INSERT INTO teacher_grades (teacher_id, grade_id)
  SELECT p_teacher_id, g.id
  FROM grades g
  WHERE g.code = ANY(p_grade_codes)
  ON CONFLICT (teacher_id, grade_id) DO NOTHING;
END;
$$;
