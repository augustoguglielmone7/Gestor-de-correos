import type { IUsuario } from "../interfaces/Iusuario";

export class ServidorCorreo {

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
}