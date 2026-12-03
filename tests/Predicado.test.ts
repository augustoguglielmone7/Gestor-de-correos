import { describe, test, expect, beforeEach } from "vitest";
import { Correo } from "../menu.ts/correos/Correos";
import { Contacto } from "../menu.ts/correos/Contacto";

import {
    esLeido,
    esNoLeido,
    esFavorito,
    combinarAND,
    combinarOR,
    combinarNOT,
    contieneTexto,
    academicosImportantes,
    pendientesDeRevision,
    paraSeguimiento,
    personalesPrioritarios
} from "../menu.ts/servicios/Predicado";

describe("RF-08 - Lectura de correos", () => {

    let correo: Correo;

    beforeEach(() => {

        correo = new Correo(
            "Información importante",
            "Aviso",
            1,
            [],
            new Contacto("Mariano Pérez", "mariano@gmail.com")
        );

    });

    test("un correo nuevo comienza como no leído", () => {

        expect(esNoLeido(correo)).toBe(true);
        expect(esLeido(correo)).toBe(false);

    });

    test("permite marcar un correo como leído", () => {

        correo.setLeido(true);

        expect(esLeido(correo)).toBe(true);
        expect(esNoLeido(correo)).toBe(false);

    });

    test("permite volver a marcar un correo como no leído", () => {

        correo.setLeido(true);
        correo.setLeido(false);

        expect(esNoLeido(correo)).toBe(true);
        expect(esLeido(correo)).toBe(false);

    });

});


describe("RF-04 - Búsqueda de correos", () => {

    const remitente = new Contacto(
        "Agustín Herrera",
        "agustin@ucp.edu.ar"
    );

    const destinatario = new Contacto(
        "Catalina López",
        "catalina@gmail.com"
    );

    const correo = new Correo(
        "La entrega será el jueves",
        "Examen final",
        1,
        [destinatario],
        remitente
    );

    test("permite buscar por asunto", () => {

        expect(contieneTexto("Examen")(correo)).toBe(true);

    });

    test("permite buscar por cuerpo", () => {

        expect(contieneTexto("entrega")(correo)).toBe(true);

    });

    test("permite buscar por nombre del remitente", () => {

        expect(contieneTexto("Herrera")(correo)).toBe(true);

    });

    test("permite buscar por email del remitente", () => {

        expect(contieneTexto("@ucp.edu.ar")(correo)).toBe(true);

    });

    test("permite buscar por nombre del destinatario", () => {

        expect(contieneTexto("Catalina")(correo)).toBe(true);

    });

    test("permite buscar por email del destinatario", () => {

        expect(contieneTexto("catalina@gmail.com")(correo))
            .toBe(true);

    });

    test("no distingue mayúsculas y minúsculas", () => {

        expect(contieneTexto("EXAMEN")(correo)).toBe(true);

    });

    test("permite coincidencias parciales", () => {

        expect(contieneTexto("exam")(correo)).toBe(true);

    });

    test("devuelve false cuando no existen coincidencias", () => {

        expect(contieneTexto("vacaciones")(correo)).toBe(false);

    });

    test("ignora espacios innecesarios en la búsqueda", () => {

        expect(contieneTexto("  EXAMEN  ")(correo)).toBe(true);

    });

});


describe("RF-05 - Filtros personalizados", () => {

    let correo: Correo;

    beforeEach(() => {

        correo = new Correo(
            "Recordatorio de entrega",
            "Examen del proyecto",
            1,
            [],
            new Contacto("Valentín Ruiz", "valentin@ucp.edu.ar")
        );

    });

    test("permite combinar condiciones mediante AND", () => {

        correo.setFavorito(true);

        const filtro = combinarAND(esFavorito, esNoLeido);

        expect(filtro(correo)).toBe(true);

        correo.setLeido(true);

        expect(filtro(correo)).toBe(false);

    });

    test("permite combinar condiciones mediante OR", () => {

        const filtro = combinarOR(esFavorito, esNoLeido);

        expect(filtro(correo)).toBe(true);

        correo.setLeido(true);

        expect(filtro(correo)).toBe(false);

        correo.setFavorito(true);

        expect(filtro(correo)).toBe(true);

    });

    test("permite negar una condición mediante NOT", () => {

        const filtro = combinarNOT(esFavorito);

        expect(filtro(correo)).toBe(true);

        correo.setFavorito(true);

        expect(filtro(correo)).toBe(false);

    });

    test("identifica correos académicos importantes", () => {

        expect(academicosImportantes(correo)).toBe(true);

        correo.setAsunto("Saludo personal");

        expect(academicosImportantes(correo)).toBe(false);

    });

    test("identifica correos pendientes de revisión", () => {

        expect(pendientesDeRevision(correo)).toBe(true);

        correo.setLeido(true);

        expect(pendientesDeRevision(correo)).toBe(false);

    });

    test("identifica correos para seguimiento", () => {

        expect(paraSeguimiento(correo)).toBe(true);

        correo.setLeido(true);

        expect(paraSeguimiento(correo)).toBe(false);

    });

    test("identifica reuniones con tilde y sin tilde", () => {

        correo.setAsunto("Reunión de equipo");

        expect(paraSeguimiento(correo)).toBe(true);

        correo.setAsunto("Reunion de equipo");

        expect(paraSeguimiento(correo)).toBe(true);

    });

    test("identifica correos personales prioritarios", () => {

        const filtro = personalesPrioritarios(
            "valentin@ucp.edu.ar"
        );

        expect(filtro(correo)).toBe(false);

        correo.setFavorito(true);

        expect(filtro(correo)).toBe(true);

    });

    test("los predicados no modifican el correo original", () => {

        const original = correo.copiar();

        academicosImportantes(correo);
        pendientesDeRevision(correo);
        paraSeguimiento(correo);

        expect(correo).toEqual(original);

    });

});