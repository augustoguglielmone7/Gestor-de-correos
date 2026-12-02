import type { Contacto } from "../correos/Contacto";

export interface ICorreo {

    getId(): number;

    getAsunto(): string;

    getCuerpo(): string;

    getRemitente(): Contacto;

    getDestinatarios(): Contacto[];

    getFecha(): Date;

    getLeido(): boolean;

    getFavorito(): boolean;

    setAsunto(asunto: string): void;

    setCuerpo(cuerpo: string): void;

    setDestinatarios(destinatarios: Contacto[]): void;

    setLeido(leido: boolean): void;

    setFavorito(favorito: boolean): void;

    copiar(): ICorreo;

}