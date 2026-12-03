import type { IUsuario } from "./Iusuario";
import type { Correo } from "../correos/Correos";

export interface IServidorCorreo {

    registrarUsuario(usuario: IUsuario): void;

    buscarUsuario(email: string): IUsuario | undefined;

    obtenerUsuarios(): IUsuario[];

    enviarCorreo(correo: Correo): void;

}