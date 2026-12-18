
-- =========================================================
-- COWORKIA - Schema PostgreSQL
-- Base de donnees : coworkia_db
-- =========================================================

-- 1. Utilisateurs
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'USER',
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_users_role
        CHECK (role IN ('USER', 'MANAGER', 'ADMIN'))
);

-- 2. Zones de coworking
CREATE TABLE IF NOT EXISTS zones (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    description VARCHAR(255),
    capacity INTEGER NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT chk_zones_capacity
        CHECK (capacity >= 0)
);

-- 3. Postes de travail
CREATE TABLE IF NOT EXISTS workstations (
    id BIGSERIAL PRIMARY KEY,
    zone_id BIGINT NOT NULL,
    code VARCHAR(100) NOT NULL UNIQUE,
    status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    accessible_pmr BOOLEAN NOT NULL DEFAULT FALSE,

    CONSTRAINT fk_workstations_zone
        FOREIGN KEY (zone_id)
        REFERENCES zones(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_workstations_status
        CHECK (status IN ('AVAILABLE', 'UNAVAILABLE'))
);

-- 4. Reservations
CREATE TABLE IF NOT EXISTS reservations (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    workstation_id BIGINT NOT NULL,
    start_at TIMESTAMP NOT NULL,
    end_at TIMESTAMP NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'CONFIRMED',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_reservations_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_reservations_workstation
        FOREIGN KEY (workstation_id)
        REFERENCES workstations(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_reservations_dates
        CHECK (start_at < end_at),

    CONSTRAINT chk_reservations_status
        CHECK (status IN ('CONFIRMED', 'CANCELLED', 'COMPLETED'))
);

-- 5. Historique d'occupation
CREATE TABLE IF NOT EXISTS occupancy_history (
    id BIGSERIAL PRIMARY KEY,
    workstation_id BIGINT NOT NULL,
    reservation_id BIGINT,
    event_type VARCHAR(30) NOT NULL,
    event_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_occupancy_workstation
        FOREIGN KEY (workstation_id)
        REFERENCES workstations(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_occupancy_reservation
        FOREIGN KEY (reservation_id)
        REFERENCES reservations(id)
        ON DELETE SET NULL,

    CONSTRAINT chk_occupancy_event_type
        CHECK (event_type IN ('RESERVED', 'CANCELLED', 'OCCUPIED', 'RELEASED'))
);

-- =========================================================
-- Index pour les recherches courantes
-- =========================================================

CREATE INDEX IF NOT EXISTS idx_workstations_zone
    ON workstations(zone_id);

CREATE INDEX IF NOT EXISTS idx_reservations_user
    ON reservations(user_id);

CREATE INDEX IF NOT EXISTS idx_reservations_workstation
    ON reservations(workstation_id);

CREATE INDEX IF NOT EXISTS idx_reservations_dates
    ON reservations(start_at, end_at);

CREATE INDEX IF NOT EXISTS idx_occupancy_workstation
    ON occupancy_history(workstation_id);

CREATE INDEX IF NOT EXISTS idx_occupancy_event_at
    ON occupancy_history(event_at);
