"""Gestión privada de invitaciones. Solo el organizador usa su perfil de AWS."""

import argparse
from datetime import datetime, timezone
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import secrets
import time

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "dist" / "piloto"
ORIGEN = "https://gitverse.amplify.app/piloto.html#"
TABLA = "gitverse-piloto-invitaciones"
DURACION = 30 * 24 * 3600


def privado(destino, texto):
    aux = destino.with_suffix(".tmp")
    with aux.open("w", encoding="utf-8") as f:
        os.fchmod(f.fileno(), 0o600)
        f.write(texto)
    aux.replace(destino)


def clave(token):
    return sha256(token.encode("ascii")).hexdigest()


def cargar_lote(ruta, cantidad, ahora):
    if not ruta.exists():
        lote = {"vence": ahora + DURACION, "tokens": [secrets.token_hex(32) for _ in range(cantidad)]}
        # Persistir antes de conectar para recuperar el mismo lote tras una interrupción.
        privado(ruta, json.dumps(lote))
    lote = json.loads(ruta.read_text(encoding="utf-8"))
    if (len(lote["tokens"]) != cantidad or len(set(lote["tokens"])) != cantidad
            or not all(re.fullmatch("[0-9a-f]{64}", t) for t in lote["tokens"])):
        raise ValueError("Revisa la cantidad o el archivo privado del lote.")
    if lote["vence"] <= ahora:
        raise ValueError("El lote caducó. Usa otro nombre para abrir uno nuevo.")
    return lote


def crear(tabla, lote):
    for token in lote["tokens"]:
        item = {"clave": clave(token), "vence": lote["vence"], "revision": 0, "ficha": "{}"}
        try:
            tabla.put_item(Item=item, ConditionExpression="attribute_not_exists(clave)")
        except tabla.meta.client.exceptions.ConditionalCheckFailedException:
            anterior = tabla.get_item(Key={"clave": item["clave"]}, ConsistentRead=True)["Item"]
            if anterior["vence"] != lote["vence"]:
                raise ValueError("Ya existe otra invitación con ese código.")


def consultar(tabla, lote, ahora):
    filas = []
    for i, token in enumerate(lote["tokens"], 1):
        item = tabla.get_item(Key={"clave": clave(token)}, ConsistentRead=True).get("Item")
        if not item or item["vence"] <= ahora:
            raise ValueError("El lote contiene enlaces pendientes de creación o vencidos.")
        ficha = json.loads(item["ficha"])
        visibles = ("antes", "despues", "integracion", "ayuda", "dificultad")
        filas.append({"id": f"P{i:02}", **{k: ficha[k] for k in visibles if k in ficha}})
    return filas


def pagina(lote, filas, enlaces=False):
    contenido = {"fecha": datetime.now(timezone.utc).isoformat(), "vence": lote["vence"]}
    if enlaces:
        contenido["enlaces"] = [ORIGEN + t for t in lote["tokens"]]
    else:
        contenido["filas"] = filas
        banco = ROOT / "docs" / "piloto" / "preguntas.json"
        contenido["banco"] = json.loads(banco.read_text(encoding="utf-8"))
    plantilla = (ROOT / "scripts" / "informe.html").read_text(encoding="utf-8")
    return plantilla.replace("/*DATOS*/null", json.dumps(contenido, ensure_ascii=False).replace("<", r"\u003c"))


def main():
    import boto3

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("accion", choices=["crear", "informe"])
    parser.add_argument("--lote", default="castillo", type=str)
    parser.add_argument("--cantidad", type=int, default=5, choices=range(1, 26))
    parser.add_argument("--tabla", default=TABLA)
    args = parser.parse_args()
    if not re.fullmatch("[a-zA-Z0-9_-]{1,40}", args.lote):
        parser.error("Elige un nombre simple para el lote.")
    carpeta = BASE / args.lote
    carpeta.mkdir(parents=True, exist_ok=True, mode=0o700)
    ruta = carpeta / "privado.json"
    if args.accion == "informe" and not ruta.exists():
        parser.error("No se encontró el lote local. Conserva su archivo privado.")
    ahora = int(time.time())
    lote = cargar_lote(ruta, args.cantidad, ahora)
    sesion = boto3.Session(profile_name="gitverse", region_name="us-east-2")
    tabla = sesion.resource("dynamodb").Table(args.tabla)
    if args.accion == "crear":
        crear(tabla, lote)
    filas = consultar(tabla, lote, ahora)
    if args.accion == "crear":
        privado(carpeta / "invitaciones.html", pagina(lote, filas, enlaces=True))
        print("Enlaces privados en", carpeta / "invitaciones.html")
    privado(carpeta / "resultados.html", pagina(lote, filas))
    print("Informe actualizado en", carpeta / "resultados.html")


if __name__ == "__main__":
    main()
