import type { IUsuario } from "../interfaces/Iusuario";
import { Correo } from "../correos/Correos";
import type { IServidorCorreo } from "../interfaces/Iservidorcorreo";

export class ServidorCorreo implements IServidorCorreo {

    private readonly usuarios: IUsuario[] = [];

    public registrarUsuario(usuario: IUsuario): void {

        const existente = this.buscarUsuario(usuario.getEmail());

        if (existente) {
            throw new Error("El usuario ya está registrado");
        }

        this.usuarios.push(usuario);
    }

    public buscarUsuario(email: string): IUsuario | undefined {

        return this.usuarios.find(
            usuario => usuario.getEmail() === email.trim().toLowerCase()
        );
    }

    public obtenerUsuarios(): IUsuario[] {

        return [...this.usuarios];
    }
    public enviarCorreo(correo: Correo): void {

     const remitente = this.buscarUsuario(
        correo.getRemitente().getEmail()
     );

     if (!remitente) {
        throw new Error("El remitente no está registrado.");
     }

     if (!correo.getAsunto().trim()) {
        throw new Error("El asunto es obligatorio.");
     }

     if (correo.getDestinatarios().length === 0) {
        throw new Error("Debe existir al menos un destinatario.");
     }

     const destinatarios: IUsuario[] = [];

     for (const contacto of correo.getDestinatarios()) {

        const usuario = this.buscarUsuario(contacto.getEmail());

        if (!usuario) {
            throw new Error("El destinatario no está registrado.");
        }

        if (usuario === remitente) {
            throw new Error("No se permite el envío a uno mismo.");
        }

        if (!destinatarios.includes(usuario)) {
            destinatarios.push(usuario);
        }
     }

     const bandejasRemitente = remitente.getBandejas();

     const existeBorrador = bandejasRemitente
        .obtenerCarpeta("borradores")
        .some(c => c.getId() === correo.getId());

     if (!existeBorrador) {
        bandejasRemitente.agregarBorrador(correo);
     }

     bandejasRemitente.moverAEnviados(correo.getId());

     for (const destinatario of destinatarios) {
        destinatario.getBandejas().agregarRecibido(correo.copiar());
     }
    }
}