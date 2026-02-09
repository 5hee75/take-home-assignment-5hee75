-- Replace tool_grades for a tool: delete rows not in list, insert missing ones (single transaction)
CREATE OR REPLACE FUNCTION set_tool_grades(p_tool_id uuid, p_grade_ids uuid[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM tool_grades
  WHERE tool_id = p_tool_id
    AND (p_grade_ids = '{}' OR grade_id <> ALL(p_grade_ids));

  INSERT INTO tool_grades (tool_id, grade_id)
  SELECT p_tool_id, unnest(p_grade_ids)
  ON CONFLICT (tool_id, grade_id) DO NOTHING;
END;
$$;

-- Replace teacher_grades for a teacher: same pattern (single transaction)
CREATE OR REPLACE FUNCTION set_teacher_grades(p_teacher_id uuid, p_grade_ids uuid[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM teacher_grades
  WHERE teacher_id = p_teacher_id
    AND (p_grade_ids = '{}' OR grade_id <> ALL(p_grade_ids));

  INSERT INTO teacher_grades (teacher_id, grade_id)
  SELECT p_teacher_id, unnest(p_grade_ids)
  ON CONFLICT (teacher_id, grade_id) DO NOTHING;
END;
$$;
