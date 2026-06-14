-- =====================================================
-- eKYC Database Migration for GYM Management System
-- FPT eKYC Integration
-- =====================================================

-- Create ekyc_sessions table first
CREATE TABLE IF NOT EXISTS ekyc_sessions (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    session_id_fpt VARCHAR(255) NOT NULL UNIQUE,
    device_type VARCHAR(50) DEFAULT 'web-sdk',
    client_uuid VARCHAR(255),
    only_engine VARCHAR(50),
    status VARCHAR(50) DEFAULT 'pending',
    is_complete BOOLEAN DEFAULT FALSE,
    retry_ocr_count INTEGER DEFAULT 0,
    retry_face_count INTEGER DEFAULT 0,
    failure_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ekyc_sessions_user_id ON ekyc_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_ekyc_sessions_session_id ON ekyc_sessions(session_id_fpt);
CREATE INDEX IF NOT EXISTS idx_ekyc_sessions_status ON ekyc_sessions(status);

COMMENT ON TABLE ekyc_sessions IS 'Lưu trữ eKYC session từ FPT';

-- Create ekyc_ocr_results table
CREATE TABLE IF NOT EXISTS ekyc_ocr_results (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES ekyc_sessions(id) ON DELETE CASCADE,
    document_type VARCHAR(50) DEFAULT 'idr',
    side_type VARCHAR(50) DEFAULT 'front_back',
    error_code VARCHAR(20),
    error_message TEXT,
    raw_response JSONB,
    attempt_number INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ekyc_ocr_session_id ON ekyc_ocr_results(session_id);

COMMENT ON TABLE ekyc_ocr_results IS 'Lưu trữ kết quả OCR từ FPT';

-- Create ekyc_ocr_fields table
CREATE TABLE IF NOT EXISTS ekyc_ocr_fields (
    id SERIAL PRIMARY KEY,
    ocr_result_id INTEGER REFERENCES ekyc_ocr_results(id) ON DELETE CASCADE,
    session_id INTEGER REFERENCES ekyc_sessions(id) ON DELETE CASCADE,
    field_key VARCHAR(100) NOT NULL,
    field_name_vn VARCHAR(255),
    field_value TEXT,
    confidence DECIMAL(5,2),
    locale VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ekyc_ocr_fields_result_id ON ekyc_ocr_fields(ocr_result_id);
CREATE INDEX IF NOT EXISTS idx_ekyc_ocr_fields_session_id ON ekyc_ocr_fields(session_id);
CREATE INDEX IF NOT EXISTS idx_ekyc_ocr_fields_key ON ekyc_ocr_fields(field_key);

COMMENT ON TABLE ekyc_ocr_fields IS 'Lưu trữ chi tiết từng field OCR';

-- Create ekyc_face_results table
CREATE TABLE IF NOT EXISTS ekyc_face_results (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES ekyc_sessions(id) ON DELETE CASCADE,
    result_code VARCHAR(20),
    is_live BOOLEAN,
    spoof_prob DECIMAL(5,2),
    is_deepfake BOOLEAN,
    liveness_code VARCHAR(20),
    is_match BOOLEAN,
    similarity DECIMAL(5,2),
    face_match_code VARCHAR(20),
    warning TEXT,
    is_complete_session BOOLEAN DEFAULT FALSE,
    attempt_number INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ekyc_face_session_id ON ekyc_face_results(session_id);

COMMENT ON TABLE ekyc_face_results IS 'Lưu trữ kết quả face verification từ FPT';

-- Create ekyc_error_logs table
CREATE TABLE IF NOT EXISTS ekyc_error_logs (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES ekyc_sessions(id) ON DELETE SET NULL,
    api_endpoint VARCHAR(500),
    http_code INTEGER,
    error_code VARCHAR(50),
    error_message TEXT,
    request_headers JSONB,
    request_body TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ekyc_error_session_id ON ekyc_error_logs(session_id);
CREATE INDEX IF NOT EXISTS idx_ekyc_error_created_at ON ekyc_error_logs(created_at);

COMMENT ON TABLE ekyc_error_logs IS 'Lưu trữ log lỗi eKYC';

-- Migration tracking table
CREATE TABLE IF NOT EXISTS schema_migrations (
    id SERIAL PRIMARY KEY,
    migration_name VARCHAR(255) NOT NULL UNIQUE,
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Record this migration
INSERT INTO schema_migrations (migration_name) 
VALUES ('002_create_ekyc_tables')
ON CONFLICT (migration_name) DO NOTHING;

-- =====================================================
-- Grant Permissions (adjust user as needed)
-- =====================================================
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_app_user;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO your_app_user;
