"""Automated API tests for LabGear backend (CRUD & multi-entity stock integrity)."""

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.store import store


@pytest.fixture(autouse=True)
def reset_store_between_tests():
    """Ensure every test starts from clean hardcoded SEED_DATA."""
    store.reset()
    yield
    store.reset()


client = TestClient(app)


def test_health_and_dashboard_summary():
    health = client.get("/api/health")
    assert health.status_code == 200
    body = health.json()
    assert body["status"] == "ok"
    assert body["storage_mode"] == "in-memory-dict-json"
    assert body["counts"] == {"users": 3, "equipments": 7, "loans": 3}

    summary = client.get("/api/dashboard/summary")
    assert summary.status_code == 200
    s = summary.json()
    assert s["total_equipments"] == 7
    assert s["total_units"] == 66
    assert s["available_units"] == 63
    assert s["borrowed_units"] == 3
    assert s["active_loans_count"] == 2
    assert s["returned_loans_count"] == 1
    assert s["total_users"] == 3


def test_users_crud_and_role_protection():
    asisten_headers = {"X-User-Id": "usr-003"}
    mahasiswa_headers = {"X-User-Id": "usr-001"}

    # Mahasiswa forbidden from creating user
    forbidden = client.post(
        "/api/users",
        headers=mahasiswa_headers,
        json={
            "nim_nip": "1301229999",
            "name": "Budi Santoso",
            "email": "budi@student.telkomuniversity.ac.id",
            "role": "mahasiswa",
            "department": "S1 Informatika",
            "phone": "0811111111",
        },
    )
    assert forbidden.status_code == 403
    assert forbidden.json()["error_code"] == "FORBIDDEN_ROLE"

    # Asisten creates user
    created = client.post(
        "/api/users",
        headers=asisten_headers,
        json={
            "nim_nip": "1301229999",
            "name": "Budi Santoso",
            "email": "budi@student.telkomuniversity.ac.id",
            "role": "mahasiswa",
            "department": "S1 Informatika",
            "phone": "0811111111",
        },
    )
    assert created.status_code == 201
    new_user = created.json()
    assert new_user["id"] == "usr-004"

    # Duplicate NIM rejected
    dup = client.post(
        "/api/users",
        headers=asisten_headers,
        json={
            "nim_nip": "1301229999",
            "name": "Budi Duplikat",
            "email": "budi2@student.telkomuniversity.ac.id",
            "role": "mahasiswa",
            "department": "S1 Informatika",
        },
    )
    assert dup.status_code == 409
    assert dup.json()["error_code"] == "DUPLICATE_ENTRY"

    # Update user
    updated = client.put(
        f"/api/users/{new_user['id']}",
        headers=asisten_headers,
        json={"name": "Budi Santoso Updated", "role": "asisten"},
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Budi Santoso Updated"
    assert updated.json()["role"] == "asisten"

    # Cannot delete user who has active BORROWED loan (usr-001)
    blocked_del = client.delete("/api/users/usr-001", headers=asisten_headers)
    assert blocked_del.status_code == 409
    assert blocked_del.json()["error_code"] == "ACTIVE_LOAN_DEPENDENCY"

    # Delete created user succeeds
    deleted = client.delete(f"/api/users/{new_user['id']}", headers=asisten_headers)
    assert deleted.status_code == 200
    assert client.get(f"/api/users/{new_user['id']}").status_code == 404


def test_equipments_crud_and_stock_delta_rules():
    asisten_headers = {"X-User-Id": "usr-003"}

    # Create equipment
    created = client.post(
        "/api/equipments",
        headers=asisten_headers,
        json={
            "code": "eq-lora",
            "name": "LoRa SX1278 Module",
            "category": "Komponen & Aksesori",
            "description": "433MHz wireless transceiver",
            "total_stock": 6,
            "condition": "Baik",
            "location": "Rak D1",
        },
    )
    assert created.status_code == 201
    eq = created.json()
    assert eq["code"] == "EQ-LORA"
    assert eq["available_stock"] == 6

    # Update total_stock on eq-001 (10 total, 8 available -> 2 currently borrowed)
    # Increasing total to 12 should make available 10
    inc = client.put(
        "/api/equipments/eq-001",
        headers=asisten_headers,
        json={"total_stock": 12},
    )
    assert inc.status_code == 200
    assert inc.json()["available_stock"] == 10

    # Decreasing total below borrowed count (2) must fail with 409
    too_low = client.put(
        "/api/equipments/eq-001",
        headers=asisten_headers,
        json={"total_stock": 1},
    )
    assert too_low.status_code == 409
    assert too_low.json()["error_code"] == "INVALID_STOCK_REDUCTION"

    # Cannot delete equipment with active loan (eq-001)
    blocked_del = client.delete("/api/equipments/eq-001", headers=asisten_headers)
    assert blocked_del.status_code == 409
    assert blocked_del.json()["error_code"] == "ACTIVE_LOAN_DEPENDENCY"

    # Delete newly added unused equipment
    ok_del = client.delete(f"/api/equipments/{eq['id']}", headers=asisten_headers)
    assert ok_del.status_code == 200


def test_loan_lifecycle_deducts_and_restores_stock():
    # eq-003 HC-SR04 starts with 15 available
    before = client.get("/api/equipments/eq-003").json()
    assert before["available_stock"] == 15

    # Borrowing more than stock fails
    fail_loan = client.post(
        "/api/loans",
        json={
            "user_id": "usr-001",
            "equipment_id": "eq-003",
            "quantity": 20,
            "purpose": "Over-limit test",
            "due_date": "2026-11-25",
        },
    )
    assert fail_loan.status_code == 409
    assert fail_loan.json()["error_code"] == "INSUFFICIENT_STOCK"

    # Create valid loan of 4 units
    created = client.post(
        "/api/loans",
        headers={"X-User-Id": "usr-001"},
        json={
            "user_id": "usr-001",
            "equipment_id": "eq-003",
            "quantity": 4,
            "purpose": "Praktikum Sensor Jarak",
            "due_date": "2026-11-25",
            "notes": "Kelompok 3",
        },
    )
    assert created.status_code == 201
    loan = created.json()
    assert loan["status"] == "BORROWED"
    assert loan["user"]["id"] == "usr-001"
    assert loan["equipment"]["available_stock"] == 11

    # Verify equipment stock deducted
    after_borrow = client.get("/api/equipments/eq-003").json()
    assert after_borrow["available_stock"] == 11

    # Update loan quantity from 4 -> 6 (delta +2 => available becomes 9)
    edited_up = client.put(
        f"/api/loans/{loan['id']}",
        headers={"X-User-Id": "usr-001"},
        json={"quantity": 6},
    )
    assert edited_up.status_code == 200
    assert client.get("/api/equipments/eq-003").json()["available_stock"] == 9

    # Update loan quantity from 6 -> 3 (delta -3 => available becomes 12)
    edited_down = client.put(
        f"/api/loans/{loan['id']}",
        headers={"X-User-Id": "usr-001"},
        json={"quantity": 3},
    )
    assert edited_down.status_code == 200
    assert client.get("/api/equipments/eq-003").json()["available_stock"] == 12

    # Return loan restores 3 units back to 15
    returned = client.post(
        f"/api/loans/{loan['id']}/return",
        headers={"X-User-Id": "usr-001"},
        json={"return_condition": "Baik", "notes": "Aman"},
    )
    assert returned.status_code == 200
    assert returned.json()["status"] == "RETURNED"
    assert returned.json()["returned_at"] is not None
    assert client.get("/api/equipments/eq-003").json()["available_stock"] == 15

    # Double return must fail
    double_ret = client.post(f"/api/loans/{loan['id']}/return")
    assert double_ret.status_code == 409
    assert double_ret.json()["error_code"] == "ALREADY_RETURNED"

    # Editing quantity of RETURNED loan must fail
    edit_ret = client.put(
        f"/api/loans/{loan['id']}",
        headers={"X-User-Id": "usr-001"},
        json={"quantity": 2},
    )
    assert edit_ret.status_code == 400
    assert edit_ret.json()["error_code"] == "INVALID_STATE_TRANSITION"

    # Deleting RETURNED loan must NOT double-add stock
    del_ret = client.delete(f"/api/loans/{loan['id']}")
    assert del_ret.status_code == 200
    assert client.get("/api/equipments/eq-003").json()["available_stock"] == 15


def test_delete_active_loan_restores_stock_and_reset_works():
    # Mahasiswa cannot create loan for another user
    cross_borrow = client.post(
        "/api/loans",
        headers={"X-User-Id": "usr-001"},
        json={
            "user_id": "usr-002",
            "equipment_id": "eq-005",
            "quantity": 1,
            "purpose": "Tes pinjam atas nama orang lain",
            "due_date": "2026-11-21",
        },
    )
    assert cross_borrow.status_code == 403
    assert cross_borrow.json()["error_code"] == "FORBIDDEN_ROLE"

    # Create active loan of 5 units on eq-005 (starts at 8)
    created = client.post(
        "/api/loans",
        json={
            "user_id": "usr-002",
            "equipment_id": "eq-005",
            "quantity": 5,
            "purpose": "Tes batal pinjam",
            "due_date": "2026-11-21",
        },
    )
    assert created.status_code == 201
    loan_id = created.json()["id"]
    assert client.get("/api/equipments/eq-005").json()["available_stock"] == 3

    # Delete BORROWED loan -> restores stock back to 8
    deleted = client.delete(f"/api/loans/{loan_id}")
    assert deleted.status_code == 200
    assert client.get("/api/equipments/eq-005").json()["available_stock"] == 8

    # Role switch & reset demo
    switched = client.post("/api/auth/switch", json={"nim_nip": "2100010012"})
    assert switched.status_code == 200
    assert switched.json()["role"] == "asisten"

    reset_res = client.post("/api/system/reset", headers={"X-User-Id": "usr-003"})
    assert reset_res.status_code == 200
    summary = reset_res.json()["summary"]
    assert summary["active_loans_count"] == 2
    assert summary["returned_loans_count"] == 1
    assert summary["available_units"] == 63
    assert client.get("/api/health").json()["counts"] == {
        "users": 3,
        "equipments": 7,
        "loans": 3,
    }
