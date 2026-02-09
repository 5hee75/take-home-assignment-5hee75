-- Grades lookup table (pre-K through 12)
CREATE TABLE grades (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    code text NOT NULL UNIQUE,
    display_name text NOT NULL,
    sort_order int NOT NULL,
    created_at timestamp DEFAULT now()
);

-- Teacher <-> Grade (many-to-many)
CREATE TABLE teacher_grades (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    grade_id uuid NOT NULL REFERENCES grades(id) ON DELETE CASCADE,
    created_at timestamp DEFAULT now(),
    UNIQUE (teacher_id, grade_id)
);

-- Tool <-> Grade (many-to-many)
CREATE TABLE tool_grades (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    tool_id uuid NOT NULL REFERENCES tools(id) ON DELETE CASCADE,
    grade_id uuid NOT NULL REFERENCES grades(id) ON DELETE CASCADE,
    created_at timestamp DEFAULT now(),
    UNIQUE (tool_id, grade_id)
);

-- Indexes for common lookups
CREATE INDEX idx_teacher_grades_teacher_id ON teacher_grades(teacher_id);
CREATE INDEX idx_teacher_grades_grade_id ON teacher_grades(grade_id);
CREATE INDEX idx_tool_grades_tool_id ON tool_grades(tool_id);
CREATE INDEX idx_tool_grades_grade_id ON tool_grades(grade_id);

-- Seed grades: pre-K, K, 1..12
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
    ('12', '12th Grade', 13);
