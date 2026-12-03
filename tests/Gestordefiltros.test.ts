import { describe, test, expect } from "vitest";
import { GestorFiltros } from "../menu.ts/servicios/Gestordefiltros";
import { GestorCarpetas } from "../menu.ts/servicios/Gestordecarpetas";
import { Filtro } from "../menu.ts/correos/Filtro";
import { Correo } from "../menu.ts/correos/Correos";
import { Contacto } from "../menu.ts/correos/Contacto";

import {
    esFavorito,
    esNoLeido,
    combinarAND,
    correosUcp
} from "../menu.ts/servicios/Predicado";

describe("RF-05: gestión de filtros", () => {

    test("permite agregar un filtro", () => {

        const gestor = new GestorFiltros();
        const filtro = new Filtro("Favoritos", () => true);

        gestor.agregarFiltro(filtro);

        expect(gestor.obtenerFiltros()).toHaveLength(1);
        expect(gestor.obtenerFiltros()).toContain(filtro);
    });

    test("no permite filtros con nombres repetidos", () => {

        const gestor = new GestorFiltros();

        gestor.agregarFiltro(new Filtro("Favoritos", () => true));

        expect(() => {
            gestor.agregarFiltro(
                new Filtro("Favoritos", () => false)
            );
        }).toThrow("Ya existe un filtro con ese nombre.");

        expect(gestor.obtenerFiltros()).toHaveLength(1);
    });

    test("no permite agregar más de cinco filtros", () => {

        const gestor = new GestorFiltros();

        for (let i = 1; i <= 5; i++) {
            gestor.agregarFiltro(
                new Filtro(`Filtro ${i}`, () => true)
            );
        }

        expect(gestor.obtenerFiltros()).toHaveLength(5);

        expect(() => {
            gestor.agregarFiltro(
                new Filtro("Filtro 6", () => true)
            );
        }).toThrow("No se pueden agregar más de cinco filtros.");

        expect(gestor.obtenerFiltros()).toHaveLength(5);
    });

    test("devuelve una copia de los filtros", () => {

        const gestor = new GestorFiltros();

        gestor.agregarFiltro(
            new Filtro("Favoritos", () => true)
        );

        const filtros = gestor.obtenerFiltros();

        filtros.pop();

        expect(filtros).toHaveLength(0);
        expect(gestor.obtenerFiltros()).toHaveLength(1);
    });

    test("devuelve un arreglo vacío cuando ningún correo cumple la condición", () => {

        const gestor = new GestorFiltros();

        const contacto = new Contacto(
            "Luciano",
            "luciano@gmail.com"
        );

        const correo = new Correo(
            "Información",
            "Aviso",
            1,
            [],
            contacto
        );

        gestor.agregarFiltro(
            new Filtro("Favoritos", esFavorito)
        );

        const resultado = gestor.aplicarFiltro(
            "Favoritos",
            [correo]
        );

        expect(resultado).toEqual([]);
    });

    test("lanza un error cuando se intenta aplicar un filtro inexistente", () => {

        const gestor = new GestorFiltros();

        expect(() => gestor.aplicarFiltro("Inexistente", []))
            .toThrow("El filtro no existe.");
    });

    test("devuelve solamente los correos favoritos", () => {

        const gestor = new GestorFiltros();

        const contacto = new Contacto(
            "Joaquín",
            "joaquin@gmail.com"
        );

        const correoFavorito = new Correo(
            "Contenido 1",
            "Reunión",
            1,
            [],
            contacto
        );

        const correoNormal = new Correo(
            "Contenido 2",
            "Trabajo",
            2,
            [],
            contacto
        );

        correoFavorito.setFavorito(true);

        const filtro = new Filtro(
            "Favoritos",
            correo => correo.getFavorito()
        );

        gestor.agregarFiltro(filtro);

        const resultado = gestor.aplicarFiltro(
            "Favoritos",
            [correoFavorito, correoNormal]
        );

        expect(resultado).toHaveLength(1);
        expect(resultado[0]?.getId()).toBe(1);
        expect(resultado).toEqual([correoFavorito]);
    });

    test("no modifica la lista original de correos", () => {

        const gestor = new GestorFiltros();

        const contacto = new Contacto(
            "Carolina",
            "carolina@gmail.com"
        );

        const correo = new Correo(
            "Contenido",
            "Reunión",
            1,
            [],
            contacto
        );

        gestor.agregarFiltro(
            new Filtro("Favoritos", esFavorito)
        );

        const correos = [correo];

        const resultado = gestor.aplicarFiltro(
            "Favoritos",
            correos
        );

        expect(resultado).toEqual([]);
        expect(correos).toHaveLength(1);
        expect(correos).toEqual([correo]);
    });

    test("combina condiciones con AND", () => {

        const contacto = new Contacto(
            "Ignacio",
            "ignacio@gmail.com"
        );

        const correo = new Correo(
            "Contenido",
            "Reunión",
            1,
            [],
            contacto
        );

        correo.setFavorito(true);

        const filtro = new Filtro(
            "Favoritos no leídos",
            correo => correo.getFavorito() && !correo.getLeido()
        );

        expect(filtro.aplicar(correo)).toBe(true);

        correo.setLeido(true);

        expect(filtro.aplicar(correo)).toBe(false);
    });

    test("combina condiciones con OR", () => {

        const contacto = new Contacto(
            "Martina",
            "martina@gmail.com"
        );

        const correo = new Correo(
            "Contenido",
            "Reunión",
            2,
            [],
            contacto
        );

        const filtro = new Filtro(
            "Favoritos o leídos",
            correo => correo.getFavorito() || correo.getLeido()
        );

        expect(filtro.aplicar(correo)).toBe(false);

        correo.setFavorito(true);

        expect(filtro.aplicar(correo)).toBe(true);

        correo.setFavorito(false);
        correo.setLeido(true);

        expect(filtro.aplicar(correo)).toBe(true);
    });

    test("combina condiciones con NOT", () => {

        const contacto = new Contacto(
            "Santiago",
            "santiago@gmail.com"
        );

        const correo = new Correo(
            "Contenido",
            "Trabajo",
            3,
            [],
            contacto
        );

        const filtro = new Filtro(
            "No favoritos",
            correo => !correo.getFavorito()
        );

        expect(filtro.aplicar(correo)).toBe(true);

        correo.setFavorito(true);

        expect(filtro.aplicar(correo)).toBe(false);
    });

    test("permite reutilizar un filtro sobre distintas bandejas", () => {

        const gestor = new GestorFiltros();
        const bandejas = new GestorCarpetas();

        const contacto = new Contacto(
            "Felipe",
            "felipe@gmail.com"
        );

        const recibido = new Correo(
            "Información recibida",
            "Reunión",
            1,
            [],
            contacto
        );

        const borrador = new Correo(
            "Información pendiente",
            "Proyecto",
            2,
            [],
            contacto
        );

        recibido.setFavorito(true);
        borrador.setFavorito(true);

        bandejas.agregarRecibido(recibido);
        bandejas.agregarBorrador(borrador);

        gestor.agregarFiltro(
            new Filtro("Favoritos", esFavorito)
        );

        const favoritosRecibidos = gestor.aplicarFiltro(
            "Favoritos",
            bandejas.obtenerCarpeta("recibidos")
        );

        const favoritosBorradores = gestor.aplicarFiltro(
            "Favoritos",
            bandejas.obtenerCarpeta("borradores")
        );

        expect(favoritosRecibidos).toEqual([recibido]);
        expect(favoritosBorradores).toEqual([borrador]);
    });

    test("los filtros se actualizan cuando cambia el estado de un correo", () => {

        const gestor = new GestorFiltros();

        const contacto = new Contacto(
            "Milagros",
            "milagros@gmail.com"
        );

        const correo = new Correo(
            "Información importante",
            "Examen",
            1,
            [],
            contacto
        );

        gestor.agregarFiltro(
            new Filtro("No leídos", esNoLeido)
        );

        const correos = [correo];

        expect(gestor.aplicarFiltro("No leídos", correos))
            .toEqual([correo]);

        correo.setLeido(true);

        expect(gestor.aplicarFiltro("No leídos", correos))
            .toEqual([]);

        correo.setLeido(false);

        expect(gestor.aplicarFiltro("No leídos", correos))
            .toEqual([correo]);
    });

    test("permite construir filtros nuevos reutilizando predicados", () => {

        const gestor = new GestorFiltros();

        const contactoUcp = new Contacto(
            "Francisco",
            "francisco@ucp.edu.ar"
        );

        const contactoPersonal = new Contacto(
            "Agustina",
            "agustina@gmail.com"
        );

        const correo1 = new Correo(
            "Información académica",
            "Examen",
            1,
            [],
            contactoUcp
        );

        const correo2 = new Correo(
            "Información personal",
            "Reunión",
            2,
            [],
            contactoPersonal
        );

        const correo3 = new Correo(
            "Entrega del trabajo",
            "Proyecto",
            3,
            [],
            contactoUcp
        );

        correo1.setFavorito(true);
        correo2.setFavorito(true);

        const filtroCompuesto = combinarAND(
            correosUcp,
            esFavorito
        );

        gestor.agregarFiltro(
            new Filtro("UCP favoritos", filtroCompuesto)
        );

        const resultado = gestor.aplicarFiltro(
            "UCP favoritos",
            [correo1, correo2, correo3]
        );

        expect(resultado).toEqual([correo1]);
    });

    test("aplicar un filtro conserva las propiedades del correo original", () => {

        const gestor = new GestorFiltros();

        const contacto = new Contacto(
            "Renzo",
            "renzo@gmail.com"
        );

        const correo = new Correo(
            "Contenido original",
            "Asunto original",
            1,
            [],
            contacto
        );

        correo.setFavorito(true);

        gestor.agregarFiltro(
            new Filtro("Favoritos", esFavorito)
        );

        const fechaOriginal = correo.getFecha();

        const resultado = gestor.aplicarFiltro(
            "Favoritos",
            [correo]
        );

        expect(resultado).toEqual([correo]);
        expect(correo.getAsunto()).toBe("Asunto original");
        expect(correo.getCuerpo()).toBe("Contenido original");
        expect(correo.getFavorito()).toBe(true);
        expect(correo.getLeido()).toBe(false);
        expect(correo.getId()).toBe(1);
        expect(correo.getRemitente()).toBe(contacto);
        expect(correo.getDestinatarios()).toEqual([]);
        expect(correo.getFecha()).toEqual(fechaOriginal);
    });

    test("permite aplicar filtros sobre una bandeja vacía", () => {

        const gestor = new GestorFiltros();
        const bandejas = new GestorCarpetas();

        gestor.agregarFiltro(
            new Filtro("Favoritos", esFavorito)
        );

        const resultado = gestor.aplicarFiltro(
            "Favoritos",
            bandejas.obtenerCarpeta("recibidos")
        );

        expect(resultado).toEqual([]);
    });

});