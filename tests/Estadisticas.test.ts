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

    test("permite contar los correos no leídos", () => {

        expect(contarNoLeidos(correos)).toBe(1);

    });

    test("permite contar los correos leídos", () => {

        expect(contarLeidos(correos)).toBe(1);

    });

    test("permite contar los correos favoritos", () => {

        expect(contarFavoritos(correos)).toBe(1);

    });

    test("permite contar correos por remitente", () => {

        expect(contarPorRemitente(correos)).toEqual({
            "rodrigo@gmail.com": 2
        });

    });

    test("calcula el porcentaje de correos leídos", () => {

        expect(porcentajeLeidos(correos)).toBe(50);

    });

    test("devuelve cero cuando no existen correos", () => {

        expect(porcentajeLeidos([])).toBe(0);

    });

});


describe("Estadísticas individuales por usuario", () => {

    test("calcula correctamente las estadísticas de un usuario", () => {

        const servidor = new ServidorCorreo();

        const remitente = new Usuario("Lorenzo", "lorenzo@gmail.com");
        const destinatario = new Usuario("Renata", "renata@gmail.com");

        servidor.registrarUsuario(remitente);
        servidor.registrarUsuario(destinatario);

        // Enviamos 10 correos.
        for (let i = 1; i <= 10; i++) {

            const correo = new Correo(
                `Mensaje ${i}`,
                `Asunto ${i}`,
                i,
                [new Contacto("Renata", "renata@gmail.com")],
                new Contacto("Lorenzo", "lorenzo@gmail.com")
            );

            servidor.enviarCorreo(correo);
        }

        const recibidos = destinatario.getBandejas()
            .obtenerCarpeta("recibidos");

        // Marcamos 6 correos como leídos
        // y 3 correos como favoritos.
        for (const correo of recibidos) {

            if (correo.getId() <= 6) {
                correo.setLeido(true);
            }

            if (correo.getId() <= 3) {
                correo.setFavorito(true);
            }
        }

        const estadisticas = new Estadisticas(destinatario);

        expect(estadisticas.totalRecibidos()).toBe(10);
        expect(estadisticas.totalEnviados()).toBe(0);
        expect(estadisticas.totalBorradores()).toBe(0);
        expect(estadisticas.totalEliminados()).toBe(0);
        expect(estadisticas.totalLeidos()).toBe(6);
        expect(estadisticas.totalNoLeidos()).toBe(4);
        expect(estadisticas.totalFavoritos()).toBe(3);
        expect(estadisticas.totalCorreos()).toBe(10);
        expect(estadisticas.porcentajeLeidos()).toBe(60);

        expect(estadisticas.correosPorRemitente()).toEqual({
            "lorenzo@gmail.com": 10
        });

        // Verificamos las estadísticas del remitente.
        const estadisticasRemitente = new Estadisticas(remitente);

        expect(estadisticasRemitente.totalEnviados()).toBe(10);
        expect(estadisticasRemitente.totalRecibidos()).toBe(0);

    });

    test("las estadísticas se actualizan al eliminar un correo", () => {

        const usuario = new Usuario("Celeste", "celeste@gmail.com");

        const correo = new Correo(
            "Información",
            "Aviso",
            1,
            [new Contacto("Celeste", "celeste@gmail.com")],
            new Contacto("Marcos", "marcos@gmail.com")
        );

        usuario.getBandejas().agregarRecibido(correo);

        const estadisticas = new Estadisticas(usuario);

        expect(estadisticas.totalRecibidos()).toBe(1);

        usuario.getBandejas().eliminar(correo.getId());

        expect(estadisticas.totalRecibidos()).toBe(0);
        expect(estadisticas.totalEliminados()).toBe(1);
        expect(estadisticas.totalCorreos()).toBe(1);

    });

});