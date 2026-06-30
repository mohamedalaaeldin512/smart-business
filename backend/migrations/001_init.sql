-- SmaRt Business - Initial Database Schema (PostgreSQL)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============ جدول المشرفين ============
CREATE TABLE IF NOT EXISTS admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============ جدول الطلبات (المرشدين / الشركات / المواقع) ============
CREATE TABLE IF NOT EXISTS registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_number SERIAL UNIQUE,

    -- القسم الأول: البيانات الأساسية
    full_name VARCHAR(150) NOT NULL,
    business_name VARCHAR(150),
    activity_type VARCHAR(30) NOT NULL CHECK (
        activity_type IN ('tour_guide','tour_company','tourist_site','transport_company','hotel','other')
    ),
    phone VARCHAR(30) NOT NULL,
    whatsapp VARCHAR(30),
    email VARCHAR(150) NOT NULL,

    -- القسم الثاني: معلومات النشاط
    service_name VARCHAR(200),
    description TEXT,
    city VARCHAR(100),
    country VARCHAR(100),
    address TEXT,
    google_maps_url TEXT,

    -- القسم الثالث: تفاصيل الخدمة
    trip_duration VARCHAR(100),
    price_per_person NUMERIC(10,2),
    price_per_group NUMERIC(10,2),
    min_people INTEGER,
    max_people INTEGER,
    languages TEXT[],            -- مصفوفة لغات
    included_services TEXT,
    excluded_services TEXT,
    cancellation_policy TEXT,

    -- حالة الطلب
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (
        status IN ('pending','under_review','approved','rejected')
    ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_registrations_status ON registrations(status);
CREATE INDEX IF NOT EXISTS idx_registrations_activity_type ON registrations(activity_type);
CREATE INDEX IF NOT EXISTS idx_registrations_created_at ON registrations(created_at);
CREATE INDEX IF NOT EXISTS idx_registrations_search ON registrations
    USING gin (to_tsvector('simple', coalesce(full_name,'') || ' ' || coalesce(business_name,'') || ' ' || coalesce(email,'')));

-- ============ جدول الملفات والمستندات المرفقة ============
CREATE TABLE IF NOT EXISTS registration_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id UUID NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
    file_type VARCHAR(30) NOT NULL CHECK (
        file_type IN ('profile_photo','company_logo','gallery_photo','intro_video',
                      'passport_id','tourism_license','commercial_register','tax_card')
    ),
    file_path VARCHAR(500) NOT NULL,
    original_name VARCHAR(255),
    mime_type VARCHAR(100),
    size_bytes BIGINT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_registration_files_reg_id ON registration_files(registration_id);

-- ============ جدول الإشعارات داخل لوحة التحكم ============
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id UUID REFERENCES registrations(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- دالة تحديث updated_at تلقائياً
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_timestamp_registrations ON registrations;
CREATE TRIGGER set_timestamp_registrations
BEFORE UPDATE ON registrations
FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();

DROP TRIGGER IF EXISTS set_timestamp_admins ON admins;
CREATE TRIGGER set_timestamp_admins
BEFORE UPDATE ON admins
FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
