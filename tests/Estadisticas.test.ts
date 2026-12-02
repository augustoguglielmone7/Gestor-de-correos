import { describe, test, expect } from "vitest";
import { Usuario } from "../menu.ts/Usuarios/Usuario";
import { ServidorCorreo } from "../menu.ts/Usuarios/Servidorcorreo";
import { Correo } from "../menu.ts/correos/Correos";
import { Contacto } from "../menu.ts/correos/Contacto";

import {
    Estadisticas,
    obtenerAsuntos,
    filtrarCorreos,
    contarNoLeidos,
    contarPorRemitente,
    contarLeidos,
    contarFavoritos,
    porcentajeLeidos
} from "../menu.ts/servicios/Estadisticas";

describe("Estadísticas mediante programación funcional", () => {

    const remitente = new Contacto("Rodrigo", "rodrigo@gmail.com");
    const destinatario = new Contacto("Pilar", "pilar@gmail.com");

    const correo1 = new Correo(
        "Información del examen",
        "Examen",
        1,
        [destinatario],
        remitente
    );

    const correo2 = new Correo(
        "Entrega del trabajo",
        "Trabajo práctico",
        2,
        [destinatario],
        remitente
    );

    correo1.setLeido(true);
    correo1.setFavorito(true);

    const correos = [correo1, correo2];

    test("permite obtener los asuntos", () => {

        expect(obtenerAsuntos(correos))
            .toEqual(["Examen", "Trabajo práctico"]);

    });

    test("permite filtrar correos según una condición", () => {

        const resultado = filtrarCorreos(
            correos,
            correo => correo.getFavorito()
        );

        expect(resultado).toEqual([correo1]);

    });