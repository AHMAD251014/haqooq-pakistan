from app.services.complaint_routing_service import match_complaint_authorities


def test_cybercrime_routes_to_nccia(db_session):
    res = match_complaint_authorities(
        db_session,
        problem_text="Someone is blackmailing me on WhatsApp",
        jurisdiction="punjab",
    )
    assert res["detected_category"] == "cybercrime"
    slugs = [m["authority"].slug for m in res["matches"]]
    assert "nccia" in slugs
    assert "fia-federal" not in slugs


def test_provincial_punjab_excludes_wafaqi_mohtasib(db_session):
    res = match_complaint_authorities(
        db_session,
        problem_text="Provincial department delaying my application",
        category="government_departments",
        jurisdiction="punjab",
    )
    slugs = [m["authority"].slug for m in res["matches"]]
    assert "ombudsman-punjab" in slugs
    assert "wafaqi-mohtasib" not in slugs


def test_missing_child_sets_emergency_flag(db_session):
    res = match_complaint_authorities(
        db_session,
        problem_text="My child is missing since morning",
        jurisdiction="punjab",
    )
    assert res["is_emergency"] is True
