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

CREATE INDEX idx_employee_active
    ON employee (active);

CREATE INDEX idx_attendance_employee_entrance
    ON attendance (id_employee, entrance);
