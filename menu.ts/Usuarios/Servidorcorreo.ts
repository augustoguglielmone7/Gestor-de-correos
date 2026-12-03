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

    private tieneCorreo(usuario: IUsuario, correoId: number): boolean {

        const bandejas = usuario.getBandejas();

        const carpetas = [
            "recibidos",
            "enviados",
            "borradores",
            "eliminados"
        ];

        return carpetas.some(nombre =>
            bandejas.obtenerCarpeta(nombre).some(
                correo => correo.getId() === correoId
            )
        );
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

        const borrador = bandejasRemitente
            .obtenerCarpeta("borradores")
            .find(c => c.getId() === correo.getId());

        // Verificar que se esté enviando el borrador original.
        if (borrador && borrador !== correo) {
            throw new Error("El correo no coincide con el borrador original.");
        }

        // Evitar correos duplicados en el remitente.
        if (!borrador && this.tieneCorreo(remitente, correo.getId())) {
            throw new Error("El correo ya está registrado.");
        }

        // Validar todos los destinatarios antes de realizar el envío.
        for (const destinatario of destinatarios) {

            if (this.tieneCorreo(destinatario, correo.getId())) {
                throw new Error("Un destinatario ya tiene un correo con ese ID.");
            }
        }

        // Preparar las copias individuales.
        const entregas = destinatarios.map(destinatario => ({
            destinatario,
            correo: correo.copiar()
        }));

        // Una vez realizadas las validaciones, concretamos el envío.
        if (!borrador) {
            bandejasRemitente.agregarBorrador(correo);
        }

        bandejasRemitente.moverAEnviados(correo.getId());

        for (const entrega of entregas) {

            entrega.destinatario.getBandejas()
                .agregarRecibido(entrega.correo);
        }
    }
}