CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Cloud services (AWS S3, Azure Storage, etc.)
CREATE TABLE cloud_service (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider TEXT NOT NULL,
    service_code TEXT NOT NULL,
    service_name TEXT,
    version TEXT,
    source_url TEXT,
    ingested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (provider, service_code)
);

-- Flexible scorecard facts (e.g., encryption_at_rest)
CREATE TABLE scorecard (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID NOT NULL REFERENCES cloud_service(id) ON DELETE CASCADE,
    key TEXT NOT NULL,
    value JSONB NOT NULL,
    UNIQUE(service_id, key)
);

-- Feature classes (capabilities)
CREATE TABLE feature_class (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID NOT NULL REFERENCES cloud_service(id) ON DELETE CASCADE,
    code TEXT,
    name TEXT NOT NULL,
    display_order INT,
    short_desc TEXT,
    long_desc TEXT,
    retired BOOLEAN DEFAULT FALSE,
    UNIQUE(service_id, code)
);

-- Feature parent-child relationships
CREATE TABLE feature_class_rel (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    parent_feature_id UUID NOT NULL REFERENCES feature_class(id) ON DELETE CASCADE,
    child_feature_id UUID NOT NULL REFERENCES feature_class(id) ON DELETE CASCADE,
    rel_type TEXT CHECK (rel_type IN ('parent','child','related')),
    UNIQUE(parent_feature_id, child_feature_id)
);

-- Actions (APIs / IAM permissions)
CREATE TABLE action (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID NOT NULL REFERENCES cloud_service(id) ON DELETE CASCADE,
    feature_class_id UUID REFERENCES feature_class(id) ON DELETE SET NULL,
    code TEXT,
    api TEXT,
    permission TEXT,
    event_name TEXT,
    stage TEXT,
    action_id_int INT,
    description TEXT,
    UNIQUE(service_id, code)
);

-- Threats
CREATE TABLE threat (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID NOT NULL REFERENCES cloud_service(id) ON DELETE CASCADE,
    feature_class_id UUID REFERENCES feature_class(id) ON DELETE SET NULL,
    code TEXT,
    name TEXT,
    description TEXT,
    hl_goal TEXT,
    mitre_attack TEXT,
    cvss_vector TEXT,
    cvss_score NUMERIC,
    cvss_severity TEXT,
    retired BOOLEAN DEFAULT FALSE,
    UNIQUE(service_id, code)
);

-- Threat required permissions (grouped into sets)
CREATE TABLE threat_access_set (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    threat_id UUID NOT NULL REFERENCES threat(id) ON DELETE CASCADE,
    logic_type TEXT CHECK (logic_type IN ('AND','OR','OPTIONAL','UNIQUE')),
    ordinal INT DEFAULT 0
);

CREATE TABLE threat_access_item (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    access_set_id UUID NOT NULL REFERENCES threat_access_set(id) ON DELETE CASCADE,
    permission_text TEXT NOT NULL,
    notes TEXT
);

-- Control objectives (high-level goals)
CREATE TABLE control_objective (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID NOT NULL REFERENCES cloud_service(id) ON DELETE CASCADE,
    code TEXT,
    title TEXT,
    description TEXT,
    UNIQUE(service_id, code)
);

-- Controls (actual prescriptive safeguards)
CREATE TABLE control (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID NOT NULL REFERENCES cloud_service(id) ON DELETE CASCADE,
    objective_id UUID REFERENCES control_objective(id) ON DELETE SET NULL,
    code TEXT,
    description TEXT,
    coso TEXT,
    nist_csf TEXT,
    testing TEXT,
    effort TEXT,
    retired BOOLEAN DEFAULT FALSE,
    UNIQUE(service_id, code)
);

-- Control mitigates threat (many-to-many)
CREATE TABLE control_mitigates_threat (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    control_id UUID NOT NULL REFERENCES control(id) ON DELETE CASCADE,
    threat_id UUID NOT NULL REFERENCES threat(id) ON DELETE CASCADE,
    impact TEXT,
    priority NUMERIC,
    priority_overall NUMERIC,
    cvss_copy TEXT,
    UNIQUE(control_id, threat_id)
);

-- Link actions directly referenced by controls
CREATE TABLE action_control_link (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action_id UUID NOT NULL REFERENCES action(id) ON DELETE CASCADE,
    control_id UUID NOT NULL REFERENCES control(id) ON DELETE CASCADE,
    notes TEXT,
    UNIQUE(action_id, control_id)
);

-- Optional tags for features (categorization)
CREATE TABLE feature_tag (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    feature_id UUID NOT NULL REFERENCES feature_class(id) ON DELETE CASCADE,
    tag TEXT
);

-- Indexes for performance
CREATE INDEX idx_feature_class_service ON feature_class(service_id);
CREATE INDEX idx_threat_service ON threat(service_id);
CREATE INDEX idx_action_service ON action(service_id);
CREATE INDEX idx_control_service ON control(service_id);
CREATE INDEX idx_scorecard_service ON scorecard(service_id);
