"""
Rollos Chile — Automatización de Control de Stock cada 3 días

Lee proveedores activos de tipo PRODUCTO y sus SKUs desde Supabase,
marca como CONSULTAR los SKUs con más de 3 días sin confirmación,
genera correos HTML + texto plano agrupados por proveedor y registra
cada solicitud en `supplier_checks`.

Uso:
  python scripts/check_stock.py --dry-run
  python scripts/check_stock.py
"""

from __future__ import annotations

import argparse
import os
import smtplib
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from typing import Any

import requests

SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
STALE_DAYS = int(os.getenv("STOCK_STALE_DAYS", "3"))

DEMO_PROVIDERS: list[dict[str, Any]] = [
    {
        "id": "11111111-1111-1111-1111-111111111111",
        "name": "Papelera Térmica Central SpA",
        "contact_email": "ventas@proveedor-termico.cl",
        "provider_type": "PRODUCTO",
        "active": True,
    },
    {
        "id": "22222222-2222-2222-2222-222222222222",
        "name": "Conversora Etiquetas Chile Ltda.",
        "contact_email": "despachos@etiquetas-ind.cl",
        "provider_type": "PRODUCTO",
        "active": True,
    },
]

DEMO_PRODUCTS: list[dict[str, Any]] = [
    {
        "sku": "RC-RT-8080",
        "name": "Rollos Térmicos 80×80 mm – Caja 50 un.",
        "supplier_id": "11111111-1111-1111-1111-111111111111",
        "stock_status": "OK",
        "stock_min": 10,
        "stock_estimated": 45,
        "last_confirmed_at": (datetime.now(timezone.utc) - timedelta(days=1)).isoformat(),
        "active": True,
    },
    {
        "sku": "RC-EMB-CINTA36",
        "name": "Cinta Adhesiva de Embalaje 48×100 m (Caja 36)",
        "supplier_id": "11111111-1111-1111-1111-111111111111",
        "stock_status": "OK",
        "stock_min": 6,
        "stock_estimated": 4,
        "last_confirmed_at": (datetime.now(timezone.utc) - timedelta(days=4)).isoformat(),
        "active": True,
    },
    {
        "sku": "RC-ET-100150",
        "name": "Etiquetas Térmicas Envío 100×150 mm",
        "supplier_id": "22222222-2222-2222-2222-222222222222",
        "stock_status": "OK",
        "stock_min": 15,
        "stock_estimated": 80,
        "last_confirmed_at": (datetime.now(timezone.utc) - timedelta(days=1)).isoformat(),
        "active": True,
    },
]


def sb_headers() -> dict[str, str]:
    return {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }


def fetch_table(table: str, query: str = "select=*") -> list[dict[str, Any]]:
    resp = requests.get(
        f"{SUPABASE_URL}/rest/v1/{table}?{query}",
        headers=sb_headers(),
        timeout=20,
    )
    resp.raise_for_status()
    return resp.json()


def is_stale_or_low(prod: dict[str, Any], cutoff: datetime) -> bool:
    last_conf_raw = prod.get("last_confirmed_at")
    if last_conf_raw:
        last_conf = datetime.fromisoformat(str(last_conf_raw).replace("Z", "+00:00"))
        if last_conf < cutoff:
            return True
    est = prod.get("stock_estimated")
    minimum = prod.get("stock_min")
    if est is not None and minimum is not None and est <= minimum:
        return True
    return False


def flag_stale_products(products: list[dict[str, Any]], dry_run: bool) -> list[dict[str, Any]]:
    cutoff = datetime.now(timezone.utc) - timedelta(days=STALE_DAYS)
    flagged: list[dict[str, Any]] = []

    for prod in products:
        if not prod.get("active", True):
            continue
        if is_stale_or_low(prod, cutoff) and prod.get("stock_status") != "CONSULTAR":
            if not dry_run:
                requests.patch(
                    f"{SUPABASE_URL}/rest/v1/products?sku=eq.{prod['sku']}",
                    headers=sb_headers(),
                    json={"stock_status": "CONSULTAR", "updated_at": datetime.now(timezone.utc).isoformat()},
                    timeout=15,
                ).raise_for_status()
            flagged.append(prod)

    return flagged


def build_email_bodies(provider_name: str, items: list[dict[str, Any]]) -> tuple[str, str]:
    plain_lines = [
        f"Hola {provider_name},",
        "",
        "Solicitamos confirmar disponibilidad actual (OK / BAJO / AGOTADO) para los siguientes SKUs de Rollos Chile:",
        "",
    ]
    html_rows = []
    for item in items:
        plain_lines.append(
            f"- {item['sku']} | {item['name']} | Estado actual: {item['stock_status']}"
        )
        html_rows.append(
            f"<tr>"
            f"<td style='padding:8px;border:1px solid #e4e4e7;font-family:monospace;'>{item['sku']}</td>"
            f"<td style='padding:8px;border:1px solid #e4e4e7;'>{item['name']}</td>"
            f"<td style='padding:8px;border:1px solid #e4e4e7;'><strong>{item['stock_status']}</strong></td>"
            f"</tr>"
        )

    plain_lines.extend(["", "Responder a este correo indicando estado actualizado.", "Equipo Rollos Chile"])

    html_body = f"""
    <div style="font-family:Helvetica,Arial,sans-serif;color:#0A0A0A;max-width:640px;">
      <h2 style="margin-bottom:8px;">Confirmación de Stock — Rollos Chile</h2>
      <p>Hola <strong>{provider_name}</strong>,</p>
      <p>Por favor confírmanos el estado de stock actual (<strong>OK</strong> / <strong>BAJO</strong> / <strong>AGOTADO</strong>) para los siguientes SKUs:</p>
      <table style="border-collapse:collapse;width:100%;font-size:14px;">
        <thead>
          <tr style="background:#F5F5F7;text-align:left;">
            <th style="padding:8px;border:1px solid #e4e4e7;">SKU</th>
            <th style="padding:8px;border:1px solid #e4e4e7;">Producto</th>
            <th style="padding:8px;border:1px solid #e4e4e7;">Estado actual</th>
          </tr>
        </thead>
        <tbody>{''.join(html_rows)}</tbody>
      </table>
      <p style="margin-top:16px;font-size:13px;color:#52525B;">Gracias, Operaciones Rollos Chile (rolloschile.cl)</p>
    </div>
    """
    return "\n".join(plain_lines), html_body


def send_email(to_email: str, subject: str, plain_body: str, html_body: str, dry_run: bool) -> None:
    smtp_host = os.getenv("SMTP_HOST", "")
    smtp_user = os.getenv("SMTP_USER", "")
    smtp_pass = os.getenv("SMTP_PASSWORD") or os.getenv("SMTP_PASS", "")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    mail_from = os.getenv("MAIL_FROM", smtp_user or "operaciones@rolloschile.cl")

    if dry_run or not smtp_host or not smtp_user or not smtp_pass:
        print(f"[DRY-RUN EMAIL] Para: {to_email} | Asunto: {subject}")
        print(plain_body)
        print("-" * 60)
        return

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = mail_from
    msg["To"] = to_email
    msg.set_content(plain_body)
    msg.add_alternative(html_body, subtype="html")

    with smtplib.SMTP(smtp_host, smtp_port, timeout=20) as server:
        server.starttls()
        server.login(smtp_user, smtp_pass)
        server.send_message(msg)


def log_supplier_check(supplier_id: str, sku: str, dry_run: bool) -> None:
    if dry_run:
        print(f"[DRY-RUN DB] Insert supplier_checks -> supplier_id={supplier_id}, sku={sku}, response_status=PENDIENTE")
        return
    requests.post(
        f"{SUPABASE_URL}/rest/v1/supplier_checks",
        headers=sb_headers(),
        json={
            "supplier_id": supplier_id,
            "sku": sku,
            "response_status": "PENDIENTE",
            "notes": "Solicitud automática cada 3 días",
        },
        timeout=15,
    ).raise_for_status()


def main() -> None:
    parser = argparse.ArgumentParser(description="Control de stock de proveedores Rollos Chile")
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Simula la ejecución en consola sin enviar correos ni escribir en Supabase.",
    )
    args = parser.parse_args()

    use_supabase = bool(SUPABASE_URL and SUPABASE_KEY)
    if not use_supabase and not args.dry_run:
        raise SystemExit(
            "Error: Define SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY, o usa --dry-run para pruebas locales."
        )

    if use_supabase:
        providers = fetch_table("providers", "select=*&provider_type=eq.PRODUCTO&active=eq.true")
        products = fetch_table("products", "select=*&active=eq.true")
    else:
        print("[DRY-RUN] Sin credenciales Supabase en entorno; usando datos de demostración.")
        providers = DEMO_PROVIDERS
        products = DEMO_PRODUCTS

    flagged = flag_stale_products(products, dry_run=args.dry_run)
    print(f"SKUs marcados/detectados para CONSULTAR (>{STALE_DAYS} días sin confirmar o bajo mínimo): {len(flagged)}")
    for item in flagged:
        print(f"  - {item['sku']} ({item['name']})")

    by_provider: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for prod in products:
        if prod.get("active", True) and prod.get("supplier_id"):
            by_provider[str(prod["supplier_id"])].append(prod)

    provider_map = {str(p["id"]): p for p in providers}
    for provider_id, items in by_provider.items():
        provider = provider_map.get(provider_id)
        if not provider or not provider.get("contact_email"):
            continue
        plain_body, html_body = build_email_bodies(provider["name"], items)
        subject = f"[Rollos Chile] Confirmación de Stock ({len(items)} SKUs)"
        send_email(provider["contact_email"], subject, plain_body, html_body, dry_run=args.dry_run)
        for item in items:
            log_supplier_check(provider_id, item["sku"], dry_run=args.dry_run)

    alert_email = os.getenv("ALERT_EMAIL", "")
    if flagged and alert_email:
        plain_alert = "SKUs marcados como CONSULTAR:\n" + "\n".join(
            f"- {p['sku']} | {p['name']}" for p in flagged
        )
        alert_items_html = "".join(
            f"<li>{p['sku']} - {p['name']}</li>" for p in flagged
        )
        html_alert = f"<p>SKUs marcados como <strong>CONSULTAR</strong>:</p><ul>{alert_items_html}</ul>"
        send_email(
            alert_email,
            f"[Alerta Rollos Chile] {len(flagged)} SKUs requieren confirmación",
            plain_alert,
            html_alert,
            dry_run=args.dry_run,
        )


if __name__ == "__main__":
    main()
