import os
import json
import uuid
import boto3
import psycopg2
from psycopg2.extras import execute_values

s3 = boto3.client("s3")

# ---- Database connection helper ----
def get_db_connection():
    return psycopg2.connect(
        host=os.environ["PGHOST"],
        port=os.environ.get("PGPORT", "5432"),
        dbname=os.environ["PGDATABASE"],
        user=os.environ["PGUSER"],
        password=os.environ["PGPASSWORD"],
        connect_timeout=5
    )

# ---- Insert helpers (handles dict and str types) ----
def insert_cloud_service(cur, provider, service_code, service_name, version, source_url):
    service_id = str(uuid.uuid4())
    cur.execute("""
        INSERT INTO cloud_service (id, provider, service_code, service_name, version, source_url)
        VALUES (%s,%s,%s,%s,%s,%s)
        ON CONFLICT (provider, service_code) DO UPDATE
        SET version = EXCLUDED.version
        RETURNING id;
    """, (service_id, provider, service_code, service_name, version, source_url))
    return cur.fetchone()[0]

def insert_scorecard(cur, service_id, scorecard):
    if isinstance(scorecard, dict):
        for k, v in scorecard.items():
            cur.execute("""
                INSERT INTO scorecard (id, service_id, key, value)
                VALUES (%s,%s,%s,%s)
                ON CONFLICT (service_id, key) DO UPDATE
                SET value = EXCLUDED.value;
            """, (str(uuid.uuid4()), service_id, k, json.dumps(v)))
    elif isinstance(scorecard, str):
        cur.execute("""
            INSERT INTO scorecard (id, service_id, key, value)
            VALUES (%s,%s,%s,%s)
            ON CONFLICT (service_id, key) DO UPDATE
            SET value = EXCLUDED.value;
        """, (str(uuid.uuid4()), service_id, scorecard, scorecard))

def insert_feature_classes(cur, service_id, features):
    feature_map = {}
    for fc in features:
        if isinstance(fc, dict):
            fid = str(uuid.uuid4())
            cur.execute("""
                INSERT INTO feature_class (id, service_id, code, name, display_order, short_desc, long_desc)
                VALUES (%s,%s,%s,%s,%s,%s,%s)
                ON CONFLICT (service_id, code) DO UPDATE
                SET name = EXCLUDED.name
                RETURNING id;
            """, (fid, service_id, fc.get("code"), fc.get("name"), fc.get("order"),
                  fc.get("short_description"), fc.get("long_description")))
            feature_map[fc.get("code")] = cur.fetchone()[0]
        elif isinstance(fc, str):
            fid = str(uuid.uuid4())
            cur.execute("""
                INSERT INTO feature_class (id, service_id, code, name)
                VALUES (%s,%s,%s,%s)
                ON CONFLICT (service_id, code) DO UPDATE
                SET name = EXCLUDED.name
                RETURNING id;
            """, (fid, service_id, fc, fc))
            feature_map[fc] = cur.fetchone()[0]
        else:
            print("Skipping unknown feature_class type:", fc)
    return feature_map

def insert_feature_rels(cur, feature_map, features):
    for fc in features:
        if isinstance(fc, dict):
            parent = feature_map.get(fc.get("code"))
            for child_code in fc.get("children", []):
                child = feature_map.get(child_code)
                if parent and child:
                    cur.execute("""
                        INSERT INTO feature_class_rel (id, parent_feature_id, child_feature_id, rel_type)
                        VALUES (%s,%s,%s,%s)
                        ON CONFLICT DO NOTHING;
                    """, (str(uuid.uuid4()), parent, child, "parent"))
        elif isinstance(fc, str):
            # No parent-child relationship for string type
            continue

def insert_actions(cur, service_id, feature_map, actions):
    for act in actions:
        if isinstance(act, dict):
            fcid = feature_map.get(act.get("feature_class"))
            cur.execute("""
                INSERT INTO action (id, service_id, feature_class_id, code, api, permission, event_name, stage, action_id_int, description)
                VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                ON CONFLICT (service_id, code) DO UPDATE
                SET api = EXCLUDED.api
                RETURNING id;
            """, (str(uuid.uuid4()), service_id, fcid, act.get("code"), act.get("api"),
                  act.get("permission"), act.get("event_name"), act.get("stage"),
                  act.get("id_int"), act.get("description")))
        elif isinstance(act, str):
            cur.execute("""
                INSERT INTO action (id, service_id, code, description)
                VALUES (%s,%s,%s,%s)
                ON CONFLICT (service_id, code) DO UPDATE
                SET description = EXCLUDED.description
                RETURNING id;
            """, (str(uuid.uuid4()), service_id, act, act))
        else:
            print("Skipping unknown action type:", act)

def ensure_feature_class(cur, service_id, code, name=None):
    # Check if feature_class exists
    cur.execute("""
        SELECT id FROM feature_class WHERE service_id=%s AND code=%s
    """, (service_id, code))
    result = cur.fetchone()
    if result:
        return result[0]
    # Insert if not exists
    fid = str(uuid.uuid4())
    cur.execute("""
        INSERT INTO feature_class (id, service_id, code, name)
        VALUES (%s,%s,%s,%s)
        ON CONFLICT (service_id, code) DO NOTHING
        RETURNING id;
    """, (fid, service_id, code, name or code))
    inserted = cur.fetchone()
    return inserted[0] if inserted else fid

def insert_threats(cur, service_id, feature_map, threats):
    threat_map = {}
    for th in threats:
        if isinstance(th, dict):
            fc_code = th.get("feature_class")
            fcid = None
            if fc_code:
                fcid = ensure_feature_class(cur, service_id, fc_code, fc_code)
            tid = str(uuid.uuid4())
            cur.execute("""
                INSERT INTO threat (id, service_id, feature_class_id, code, name, description, hl_goal, mitre_attack,
                                    cvss_vector, cvss_score, cvss_severity, retired)
                VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                ON CONFLICT (service_id, code) DO UPDATE
                SET name = EXCLUDED.name,
                    description = EXCLUDED.description,
                    hl_goal = EXCLUDED.hl_goal,
                    mitre_attack = EXCLUDED.mitre_attack,
                    cvss_vector = EXCLUDED.cvss_vector,
                    cvss_score = EXCLUDED.cvss_score,
                    cvss_severity = EXCLUDED.cvss_severity,
                    retired = EXCLUDED.retired
                RETURNING id;
            """, (
                tid, service_id, fcid, th.get("code"), th.get("name"), th.get("description"),
                th.get("hl_goal"), ",".join(th.get("mitre_attack", [])) if th.get("mitre_attack") else None,
                th.get("cvss", {}).get("vector") if th.get("cvss") else None,
                th.get("cvss", {}).get("score") if th.get("cvss") else None,
                th.get("cvss", {}).get("severity") if th.get("cvss") else None,
                th.get("retired", False)
            ))
            threat_id = cur.fetchone()[0]
            threat_map[th.get("code")] = threat_id

            for logic, perms in th.get("access", {}).items():
                if not perms: continue
                set_id = str(uuid.uuid4())
                cur.execute("""
                    INSERT INTO threat_access_set (id, threat_id, logic_type)
                    VALUES (%s,%s,%s);
                """, (set_id, threat_id, logic))
                for p in perms:
                    cur.execute("""
                        INSERT INTO threat_access_item (id, access_set_id, permission_text)
                        VALUES (%s,%s,%s);
                    """, (str(uuid.uuid4()), set_id, p))
        elif isinstance(th, str):
            tid = str(uuid.uuid4())
            cur.execute("""
                INSERT INTO threat (id, service_id, code, name)
                VALUES (%s,%s,%s,%s)
                ON CONFLICT (service_id, code) DO UPDATE
                SET name = EXCLUDED.name
                RETURNING id;
            """, (tid, service_id, th, th))
            threat_id = cur.fetchone()[0]
            threat_map[th] = threat_id
        else:
            print("Skipping unknown threat type:", th)
    return threat_map

def insert_control_objectives(cur, service_id, objectives):
    obj_map = {}
    for obj in objectives:
        if isinstance(obj, dict):
            oid = str(uuid.uuid4())
            cur.execute("""
                INSERT INTO control_objective (id, service_id, code, title, description)
                VALUES (%s,%s,%s,%s,%s)
                ON CONFLICT (service_id, code) DO UPDATE
                SET title = EXCLUDED.title
                RETURNING id;
            """, (oid, service_id, obj.get("code"), obj.get("title"), obj.get("description")))
            obj_map[obj.get("code")] = cur.fetchone()[0]
        elif isinstance(obj, str):
            oid = str(uuid.uuid4())
            cur.execute("""
                INSERT INTO control_objective (id, service_id, code, title)
                VALUES (%s,%s,%s,%s)
                ON CONFLICT (service_id, code) DO UPDATE
                SET title = EXCLUDED.title
                RETURNING id;
            """, (oid, service_id, obj, obj))
            obj_map[obj] = cur.fetchone()[0]
        else:
            print("Skipping unknown control_objective type:", obj)
    return obj_map

def insert_controls(cur, service_id, obj_map, controls, threat_map):
    for c in controls:
        if isinstance(c, dict):
            cid = str(uuid.uuid4())
            objid = obj_map.get(c.get("objective"))
            cur.execute("""
                INSERT INTO control (id, service_id, objective_id, code, description, coso, nist_csf, testing, effort, retired)
                VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                ON CONFLICT (service_id, code) DO UPDATE
                SET description = EXCLUDED.description
                RETURNING id;
            """, (cid, service_id, objid, c.get("code"), c.get("description"),
                  c.get("coso"), c.get("nist_csf"), c.get("testing"), c.get("effort"),
                  c.get("retired", False)))
            control_id = cur.fetchone()[0]

            for m in c.get("mitigate", []):
                thid = threat_map.get(m.get("threat"))
                if not thid: continue
                cur.execute("""
                    INSERT INTO control_mitigates_threat (id, control_id, threat_id, impact, priority, priority_overall, cvss_copy)
                    VALUES (%s,%s,%s,%s,%s,%s,%s)
                    ON CONFLICT DO NOTHING;
                """, (str(uuid.uuid4()), control_id, thid, m.get("impact"), m.get("priority"),
                      m.get("priority_overall"), m.get("cvss")))
        elif isinstance(c, str):
            cid = str(uuid.uuid4())
            cur.execute("""
                INSERT INTO control (id, service_id, code, description)
                VALUES (%s,%s,%s,%s)
                ON CONFLICT (service_id, code) DO UPDATE
                SET description = EXCLUDED.description
                RETURNING id;
            """, (cid, service_id, c, c))
        else:
            print("Skipping unknown control type:", c)

# ---- Lambda Handler ----
def lambda_handler(event, context):
    print("Received event:", json.dumps(event))
    bucket = event["Records"][0]["s3"]["bucket"]["name"]
    key = event["Records"][0]["s3"]["object"]["key"]

    # Download file from S3
    tmp_path = f"/tmp/{os.path.basename(key)}"
    s3.download_file(bucket, key, tmp_path)

    # Load JSON
    with open(tmp_path, "r") as f:
        data = json.load(f)

    provider = data.get("metadata", {}).get("provider", "unknown")
    service_code = data.get("metadata", {}).get("service", "unknown")

    conn = get_db_connection()
    cur = conn.cursor()

    try:
        service_id = insert_cloud_service(
            cur, provider, service_code,
            data.get("metadata", {}).get("service"),
            data.get("metadata", {}).get("version"),
            data.get("metadata", {}).get("url")
        )
        insert_scorecard(cur, service_id, data.get("scorecard", {}))
        feature_classes = data.get("feature_classes", [])
        if not isinstance(feature_classes, list):
            print("feature_classes is not a list:", feature_classes)
            feature_classes = []
        feature_map = insert_feature_classes(cur, service_id, feature_classes)
        insert_feature_rels(cur, feature_map, feature_classes)
        insert_actions(cur, service_id, feature_map, data.get("actions", []))
        threat_map = insert_threats(cur, service_id, feature_map, data.get("threats", []))
        obj_map = insert_control_objectives(cur, service_id, data.get("control_objectives", []))
        insert_controls(cur, service_id, obj_map, data.get("controls", []), threat_map)

        conn.commit()
        print(f"Ingest completed for {provider}:{service_code}")
    except Exception as e:
        conn.rollback()
        print("Error during ingestion:", str(e))
        raise
    finally:
        cur.close()
        conn.close()

    return {"status": "ok", "provider": provider, "service": service_code}
