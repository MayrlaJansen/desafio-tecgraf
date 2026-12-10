
BEGIN;

-- ==========================================
-- 1. CRIACAO DAS TABELAS
-- ==========================================

CREATE TABLE employee (
    id_social_number NUMERIC(11, 0) PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    birth_date DATE NOT NULL,
    gender VARCHAR(1) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    base_salary NUMERIC(12, 2) NOT NULL,
    address VARCHAR(255),
    type CHAR(1) NOT NULL,

    CONSTRAINT chk_employee_gender
        CHECK (gender IN ('M', 'F', 'N')),

    CONSTRAINT chk_employee_type
        CHECK (type IN ('A', 'B', 'C', 'D')),

    CONSTRAINT chk_employee_base_salary
        CHECK (base_salary >= 0)
);

CREATE TABLE payment (
    id_employee NUMERIC(11, 0) NOT NULL,
    month SMALLINT NOT NULL,
    year SMALLINT NOT NULL,
    payment NUMERIC(12, 2) NOT NULL,

    CONSTRAINT pk_payment
        PRIMARY KEY (id_employee, month, year),

    CONSTRAINT fk_payment_employee
        FOREIGN KEY (id_employee)
        REFERENCES employee (id_social_number),

    CONSTRAINT chk_payment_month
        CHECK (month BETWEEN 1 AND 12),

    CONSTRAINT chk_payment_year
        CHECK (year > 0),

    CONSTRAINT chk_payment_value
        CHECK (payment >= 0)
);

CREATE TABLE attendance (
    id_employee NUMERIC(11, 0) NOT NULL,
    entrance TIMESTAMP NOT NULL,

    CONSTRAINT pk_attendance
        PRIMARY KEY (id_employee, entrance),

    CONSTRAINT fk_attendance_employee
        FOREIGN KEY (id_employee)
        REFERENCES employee (id_social_number)
);

-- ==========================================
-- 2. INDICES
-- ==========================================

CREATE INDEX idx_employee_active
    ON employee (active);

CREATE INDEX idx_attendance_employee_entrance
    ON attendance (id_employee, entrance);

-- ==========================================
-- 3. FUNCIONARIOS FICTICIOS
-- ==========================================

INSERT INTO employee (
    id_social_number,
    first_name,
    last_name,
    birth_date,
    gender,
    active,
    base_salary,
    address,
    type
) VALUES
(10000000001, 'Ana', 'Silva', '1992-04-15', 'F', TRUE, 3500.00, 'Rua das Flores, 100 - CEP: 65000-001', 'A'),
(10000000002, 'Bruno', 'Santos', '1988-09-22', 'M', TRUE, 4200.00, 'Av. Central, 250 - CEP: 65000-002', 'B'),
(10000000003, 'Carla', 'Oliveira', '1998-01-10', 'F', TRUE, 2800.00, 'Rua do Sol, 45 - CEP: 65000-003', 'C'),
(10000000004, 'Daniel', 'Costa', '1995-11-03', 'M', TRUE, 3100.00, 'Rua Azul, 80 - CEP: 65000-004', 'D'),
(10000000005, 'Eduarda', 'Ferreira', '1990-06-18', 'F', TRUE, 5500.00, 'Av. Brasil, 120 - CEP: 65000-005', 'A'),
(10000000006, 'Felipe', 'Almeida', '2002-03-27', 'M', TRUE, 1800.00, 'Rua Nova, 30 - CEP: 65000-006', 'B'),
(10000000007, 'Gabriela', 'Lima', '1985-12-05', 'F', FALSE, 3900.00, 'Rua Verde, 200 - CEP: 65000-007', 'C'),
(10000000008, 'Henrique', 'Mendes', '1997-07-14', 'M', TRUE, 4600.00, 'Av. Norte, 500 - CEP: 65000-008', 'D');

-- ==========================================
-- 4. PAGAMENTOS FICTICIOS
-- Setembro, Outubro e Novembro de 2026
-- ==========================================

INSERT INTO payment (
    id_employee,
    month,
    year,
    payment
) VALUES
-- Setembro
(10000000001, 9, 2026, 3500.00),
(10000000002, 9, 2026, 4200.00),
(10000000003, 9, 2026, 2800.00),
(10000000004, 9, 2026, 3100.00),
(10000000005, 9, 2026, 5500.00),
(10000000006, 9, 2026, 1800.00),
(10000000007, 9, 2026, 3900.00),
(10000000008, 9, 2026, 4600.00),

-- Outubro
(10000000001, 10, 2026, 3500.00),
(10000000002, 10, 2026, 4200.00),
(10000000003, 10, 2026, 2650.00),
(10000000004, 10, 2026, 3100.00),
(10000000005, 10, 2026, 5500.00),
(10000000006, 10, 2026, 1800.00),
(10000000007, 10, 2026, 3900.00),
(10000000008, 10, 2026, 4600.00),

-- Novembro
(10000000001, 11, 2026, 3500.00),
(10000000002, 11, 2026, 4200.00),
(10000000003, 11, 2026, 2750.00),
(10000000004, 11, 2026, 3100.00),
(10000000005, 11, 2026, 5500.00),
(10000000006, 11, 2026, 1800.00),
(10000000007, 11, 2026, 0.00),
(10000000008, 11, 2026, 4600.00);

-- ==========================================
-- 5. REGISTROS DE PONTO FICTICIOS
-- Novembro de 2026
-- ==========================================

INSERT INTO attendance (
    id_employee,
    entrance
) VALUES
(10000000001, '2026-11-03 08:00:00'),
(10000000001, '2026-11-04 08:05:00'),
(10000000001, '2026-11-05 08:00:00'),
(10000000002, '2026-11-03 08:10:00'),
(10000000002, '2026-11-04 08:00:00'),
(10000000003, '2026-11-03 09:00:00'),
(10000000003, '2026-11-04 09:05:00'),
(10000000004, '2026-11-03 08:00:00'),
(10000000004, '2026-11-04 08:15:00'),
(10000000005, '2026-11-03 07:55:00'),
(10000000005, '2026-11-04 08:00:00'),
(10000000006, '2026-11-03 09:00:00'),
(10000000006, '2026-11-04 09:00:00'),
(10000000007, '2026-11-03 08:00:00'),
(10000000008, '2026-11-03 08:00:00'),
(10000000008, '2026-11-04 08:10:00');

COMMIT;
