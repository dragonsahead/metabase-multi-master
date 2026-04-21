import os
import requests

host = os.environ.get("host") if os.environ.get("host") else "http://localhost"
port = os.environ.get("port") if os.environ.get("port") else "3000"
health_check_endpoint = f"{host}:{port}/api/health"
properties = f"{host}:{port}/api/session/properties"
setup_url = f"{host}:{port}/api/setup"
database = f"{host}:{port}/api/database"
login = f"{host}:{port}/api/session"

pg_sample_15 = {"is_on_demand":False,"is_full_sync":True,"is_sample":False,"cache_ttl":None,"refingerprint":False,"auto_run_queries":True,"schedules":{},"details":{"host":"postgres-data1","port":None,"dbname":"sample","user":"metabase","use-auth-provider":False,"password":"metasample123","schema-filters-type":"all","ssl":False,"tunnel-enabled":False,"advanced-options":False},"name":"postgres-data1","engine":"postgres"}

# No additional analytics databases; Galera is only MB_DB (see docker-compose).
dbs = [pg_sample_15]


def health():
    response = requests.get(health_check_endpoint, verify=False, timeout=30)
    if response.json()["status"] == "ok":
        return "healthy"
    return health()


if health() == "healthy" and os.environ.get("retry") == "yes":
    login_payload = {"username": "a@b.com", "password": "metabot1"}
    session = requests.Session()
    session.post(login, verify=False, json=login_payload, timeout=30)
    for i in range(int(os.environ.get("dbs", "0"))):
        db = dbs[i]
        session.post(database, verify=False, json=db, timeout=30)

if health() == "healthy" and os.environ.get("retry") is None:
    session = requests.Session()
    token = session.get(properties, verify=False, timeout=30).json()["setup-token"]
    setup_payload = {
        "token": f"{token}",
        "user": {
            "first_name": "a",
            "last_name": "b",
            "email": "a@b.com",
            "password": "metabot1",
        },
        "prefs": {
            "site_name": "metabot1",
            "site_locale": "en",
            "allow_tracking": False,
        },
    }
    try:
        print(f"sending a call with token: {setup_payload}")
        session.post(setup_url, verify=False, json=setup_payload, timeout=60)
        for i in range(int(os.environ.get("dbs", "0"))):
            db = dbs[i]
            try:
                session.post(database, verify=False, json=db, timeout=30)
            except Exception:
                session.post(database, verify=False, json=db, timeout=30)
    except Exception:
        exit()
