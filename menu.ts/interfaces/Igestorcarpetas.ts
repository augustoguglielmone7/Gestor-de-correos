import type { Correo } from "../correos/Correos";
import type { Contacto } from "../correos/Contacto";

export interface IGestorCarpetas {

    agregarRecibido(correo: Correo): void;

    agregarBorrador(correo: Correo): void;

    moverAEnviados(correoId: number): void;

    obtenerCarpeta(nombre: string): Correo[];

    buscar(texto: string): Correo[];

    buscarPorAsunto(asunto: string): Correo[];

    filtrar(
        nombre: string,
        predicado: (correo: Correo) => boolean
    ): Correo[];

    obtenerNoLeidos(nombre: string): Correo[];

    obtenerFavoritos(): Correo[];

    eliminar(correoId: number): void;

    restaurar(correoId: number): void;
    editarBorrador(
       correoId: number,
       asunto: string,
       cuerpo: string,
       destinatarios: Contacto[]
    ): void;

}