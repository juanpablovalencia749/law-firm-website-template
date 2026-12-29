-- Esquema de la base de datos para el formulario de consultas.
-- Uso local:     mysql -u root -p < schema.sql
-- Uso en RDS:    mysql -h <rds-endpoint> -u admin -p < schema.sql
--
-- En RDS la base de datos ya existe (se crea desde la consola o con
-- CREATE DATABASE); este archivo solo crea la tabla que usa server.js.

CREATE DATABASE IF NOT EXISTS consultation_app
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE consultation_app;

CREATE TABLE IF NOT EXISTS consultations (
  id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name        VARCHAR(150)    NOT NULL,
  email            VARCHAR(150)    NOT NULL,
  phone            VARCHAR(40)     NOT NULL,
  case_type        VARCHAR(50)     NOT NULL,
  case_description TEXT            NOT NULL,
  created_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
